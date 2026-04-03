import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { CategoryBadge, PriorityBadge, StatusBadge } from "@/components/badges";
import CommentThread from "@/components/comment-thread";
import TicketActions from "@/components/ticket-actions";

export default async function TicketDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  const { id } = await params;

  const ticket = await db.ticket.findUnique({
    where: { id },
    include: {
      submittedBy: { select: { id: true, name: true, email: true } },
      assignedTo: { select: { id: true, name: true } },
      comments: {
        include: { author: { select: { name: true, role: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!ticket) notFound();

  const role = session.user.role;
  if (role === "CUSTOMER" && ticket.userId !== session.user.id) notFound();

  const agents = (role === "SUPERVISOR" || role === "ADMIN")
    ? await db.user.findMany({ where: { role: "AGENT" }, select: { id: true, name: true } })
    : [];

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <div className="flex items-start gap-3 mb-2">
          <div className="flex-1">
            <h1 className="text-xl font-semibold text-gray-900">{ticket.title}</h1>
            <p className="text-sm text-gray-500">
              Submitted by {ticket.submittedBy.name} · {new Date(ticket.createdAt).toLocaleString()}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <CategoryBadge category={ticket.category} />
          <PriorityBadge priority={ticket.priority} />
          <StatusBadge status={ticket.status} />
        </div>
      </div>

      {ticket.aiReason && (
        <div className="bg-indigo-50 border border-indigo-100 rounded-lg px-4 py-3">
          <p className="text-xs font-medium text-indigo-600 mb-0.5">AI Classification Reason</p>
          <p className="text-sm text-indigo-800">{ticket.aiReason}</p>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-2">Description</h3>
        <p className="text-sm text-gray-700 whitespace-pre-wrap">{ticket.description}</p>
      </div>

      <TicketActions
        ticket={{ id: ticket.id, status: ticket.status, agentId: ticket.agentId }}
        role={role}
        agents={agents}
      />

      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <CommentThread ticketId={ticket.id} comments={ticket.comments} />
      </div>
    </div>
  );
}
