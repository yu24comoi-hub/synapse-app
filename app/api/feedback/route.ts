import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { store } from "@/lib/store";
import { generateFeedback } from "@/lib/claude";
import { getContentForMember, hasAnswered } from "@/lib/access";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { contentId } = await req.json();
  if (!contentId) {
    return NextResponse.json({ error: "Missing contentId" }, { status: 400 });
  }

  const found = await getContentForMember(contentId, session.user.id);
  if (!found) {
    return NextResponse.json({ error: "Content not found" }, { status: 404 });
  }
  const contentSession = found.session;

  // 未回答者がフィードバック経由で他者の回答を知ることを防ぐ
  if (!hasAnswered(contentSession, session.user.id)) {
    return NextResponse.json({ error: "先に回答してください" }, { status: 403 });
  }

  if (contentSession.answers.length === 0) {
    return NextResponse.json({ error: "No answers yet" }, { status: 400 });
  }

  const feedback = await generateFeedback(
    contentSession.content.title,
    contentSession.question,
    contentSession.answers.map((a) => ({ memberName: a.memberName, text: a.text }))
  );

  await store.setFeedback(contentId, feedback);
  return NextResponse.json(feedback);
}
