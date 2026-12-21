import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { stock } from "@/lib/stock";
import { getContentForMember, redactForViewer } from "@/lib/access";
import ContentCard from "@/components/content/ContentCard";

export default async function StockPage() {
  const session = await getServerSession(authOptions);
  const userId = session!.user.id;

  const stockedIds = await stock.getIds(userId);
  // 所属グループのコンテンツのみ表示し、未回答のものは他者回答を伏せる
  const sessions = (
    await Promise.all(stockedIds.map((id) => getContentForMember(id, userId)))
  )
    .filter((f): f is NonNullable<typeof f> => f !== null)
    .map((f) => redactForViewer(f.session, userId));

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-900">ストック</h2>

      {sessions.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-4xl mb-4">🔖</p>
          <p className="text-lg font-medium mb-1">ストックがありません</p>
          <p className="text-sm">気になったトピックのブックマークアイコンを押してストックできます</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map((s) =>
            s ? (
              <ContentCard
                key={s.content.id}
                session={s}
                userId={userId}
              />
            ) : null
          )}
        </div>
      )}
    </div>
  );
}
