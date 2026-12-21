import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { store } from "@/lib/store";
import { groups } from "@/lib/groups";
import { redactForViewer } from "@/lib/access";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const group = await groups.getByUserId(session.user.id);
  if (!group) {
    return NextResponse.json([], { status: 200 });
  }

  const all = await store.getAll(group.id);
  return NextResponse.json(all.map((s) => redactForViewer(s, session.user.id)));
}
