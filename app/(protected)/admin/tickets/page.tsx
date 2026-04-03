import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import TicketTable from "@/components/ticket-table";

export default async function AdminTicketsPage() {
  const session = await getServerSession(authOptions);
  if (!session || !["ADMIN", "SUPERVISOR"].includes(session.user.role)) redirect("/dashboard");

  const tickets = await db.ticket.findMany({
    include: {
      submittedBy: { select: { name: true } },
      assignedTo: { select: { name: true } },
      _count: { select: { comments: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">All Tickets</h1>
        <p className="text-sm text-gray-500">{tickets.length} total tickets</p>
      </div>
      <TicketTable tickets={tickets} />
    </div>
  );
}
