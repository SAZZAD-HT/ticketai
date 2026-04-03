import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import TicketTable from "@/components/ticket-table";
import Link from "next/link";
import { Category, Priority, Status } from "@/app/generated/prisma/client";

type SearchParams = Promise<{ status?: string; category?: string; priority?: string }>;

export default async function TicketsPage({ searchParams }: { searchParams: SearchParams }) {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  const params = await searchParams;
  const role = session.user.role;
  const userId = session.user.id;

  const where: Record<string, unknown> = {};
  if (params.status) where.status = params.status as Status;
  if (params.category) where.category = params.category as Category;
  if (params.priority) where.priority = params.priority as Priority;
  if (role === "CUSTOMER") where.userId = userId;
  if (role === "AGENT") where.agentId = userId;

  const tickets = await db.ticket.findMany({
    where,
    include: {
      submittedBy: { select: { name: true } },
      assignedTo: { select: { name: true } },
      _count: { select: { comments: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Tickets</h1>
          <p className="text-sm text-gray-500">{tickets.length} ticket{tickets.length !== 1 ? "s" : ""}</p>
        </div>
        {role === "CUSTOMER" && (
          <Link href="/tickets/new" className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700 transition-colors">
            New Ticket
          </Link>
        )}
      </div>

      <form className="flex flex-wrap gap-3">
        <select name="status" defaultValue={params.status ?? ""}
          className="rounded-md border-gray-300 text-sm focus:ring-indigo-500 focus:border-indigo-500">
          <option value="">All Statuses</option>
          {(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"] as Status[]).map((s) => (
            <option key={s} value={s}>{s.replace("_", " ")}</option>
          ))}
        </select>
        <select name="category" defaultValue={params.category ?? ""}
          className="rounded-md border-gray-300 text-sm focus:ring-indigo-500 focus:border-indigo-500">
          <option value="">All Categories</option>
          {(["BUG", "FEATURE_REQUEST", "BILLING", "ACCOUNT", "GENERAL_INQUIRY"] as Category[]).map((c) => (
            <option key={c} value={c}>{c.replace("_", " ")}</option>
          ))}
        </select>
        <select name="priority" defaultValue={params.priority ?? ""}
          className="rounded-md border-gray-300 text-sm focus:ring-indigo-500 focus:border-indigo-500">
          <option value="">All Priorities</option>
          {(["LOW", "MEDIUM", "HIGH", "CRITICAL"] as Priority[]).map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
        <button type="submit" className="px-4 py-2 rounded-md bg-gray-100 text-gray-700 text-sm hover:bg-gray-200 transition-colors">Filter</button>
        <a href="/tickets" className="px-4 py-2 rounded-md text-gray-500 text-sm hover:text-gray-700 transition-colors">Clear</a>
      </form>

      <TicketTable tickets={tickets} />
    </div>
  );
}
