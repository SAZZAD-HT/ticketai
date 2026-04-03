import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import StatsCards from "@/components/stats-cards";
import CategoryChart from "@/components/category-chart";
import { CategoryBadge, StatusBadge } from "@/components/badges";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  const role = session.user.role;
  const userId = session.user.id;

  const scope =
    role === "CUSTOMER" ? { userId } :
    role === "AGENT" ? { agentId: userId } :
    {};

  const [open, inProgress, resolved, closed] = await Promise.all([
    db.ticket.count({ where: { ...scope, status: "OPEN" } }),
    db.ticket.count({ where: { ...scope, status: "IN_PROGRESS" } }),
    db.ticket.count({ where: { ...scope, status: "RESOLVED" } }),
    db.ticket.count({ where: { ...scope, status: "CLOSED" } }),
  ]);

  const recentTickets = await db.ticket.findMany({
    where: scope,
    orderBy: { createdAt: "desc" },
    take: 5,
    include: { submittedBy: { select: { name: true } } },
  });

  const categoryGroups = await db.ticket.groupBy({
    by: ["category"],
    where: scope,
    _count: { id: true },
  });
  const categoryData = categoryGroups.map((g) => ({
    category: g.category,
    count: g._count.id,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500">Welcome back, {session.user.name}</p>
      </div>

      <StatsCards stats={{ open, inProgress, resolved, closed }} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CategoryChart data={categoryData} />

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-700">Recent Tickets</h3>
            <Link href="/tickets" className="text-xs text-indigo-600 hover:underline">View all</Link>
          </div>
          <div className="space-y-3">
            {recentTickets.length === 0 && <p className="text-sm text-gray-400">No tickets yet.</p>}
            {recentTickets.map((t) => (
              <Link key={t.id} href={`/tickets/${t.id}`} className="flex items-center gap-3 group">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate group-hover:text-indigo-600">{t.title}</p>
                  <p className="text-xs text-gray-400">{t.submittedBy.name}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <CategoryBadge category={t.category} />
                  <StatusBadge status={t.status} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
