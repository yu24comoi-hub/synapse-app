import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { store } from "@/lib/store";
import { groups } from "@/lib/groups";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const group = await groups.getByUserId(session.user.id);
  if (!group) {
    return NextResponse.json([], { status: 200 });
  }

  return NextResponse.json(await store.getAll(group.id));
}
