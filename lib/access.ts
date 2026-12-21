// 追加理由: コンテンツへのアクセス権（グループ所属）と、未回答者への回答非表示をサーバー側で一元的に扱うため
import { store } from "./store";
import { groups } from "./groups";
import type { ContentSession, Group } from "@/types";

/**
 * ユーザーが所属するグループのコンテンツのみ返す。
 * 所属していない・存在しない場合は null（呼び出し側で 404 を返す）。
 */
export async function getContentForMember(
  contentId: string,
  userId: string
): Promise<{ session: ContentSession; group: Group } | null> {
  const session = await store.get(contentId);
  if (!session) return null;
  const group = await groups.get(session.content.groupId);
  if (!group || !group.memberIds.includes(userId)) return null;
  return { session, group };
}

export function hasAnswered(session: ContentSession, userId: string): boolean {
  return session.answers.some((a) => a.memberId === userId);
}

/**
 * 未回答のユーザーには他メンバーの回答本文・フィードバックを渡さない（独立した思考を守る）。
 * 回答件数や誰が回答済みかは表示に使うので残す。
 */
export function redactForViewer(session: ContentSession, userId: string): ContentSession {
  if (hasAnswered(session, userId)) return session;
  return {
    ...session,
    answers: session.answers.map((a) => ({ ...a, text: "" })),
    feedback: undefined,
    nextQuestionAnswers: undefined,
  };
}
