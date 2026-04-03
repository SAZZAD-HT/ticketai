import Link from "next/link";
import { CategoryBadge, PriorityBadge, StatusBadge } from "@/components/badges";
import { Category, Priority, Status } from "@/app/generated/prisma/client";

type TicketRow = {
  id: string;
  title: string;
  category: Category;
  priority: Priority;
  status: Status;
  createdAt: Date;
  submittedBy: { name: string };
  assignedTo: { name: string } | null;
  _count: { comments: number };
};

export default function TicketTable({ tickets }: { tickets: TicketRow[] }) {
  if (tickets.length === 0) {
    return <p className="text-sm text-gray-400 py-6 text-center">No tickets found.</p>;
  }
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-left">
          <tr>
            <th className="px-4 py-3 font-medium text-gray-500">Title</th>
            <th className="px-4 py-3 font-medium text-gray-500">Category</th>
            <th className="px-4 py-3 font-medium text-gray-500">Priority</th>
            <th className="px-4 py-3 font-medium text-gray-500">Status</th>
            <th className="px-4 py-3 font-medium text-gray-500">Assigned</th>
            <th className="px-4 py-3 font-medium text-gray-500">Created</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-100">
          {tickets.map((t) => (
            <tr key={t.id} className="hover:bg-gray-50 transition-colors">
              <td className="px-4 py-3">
                <Link href={`/tickets/${t.id}`} className="font-medium text-gray-900 hover:text-indigo-600 line-clamp-1">
                  {t.title}
                </Link>
                <p className="text-xs text-gray-400">{t.submittedBy.name} · {t._count.comments} comment{t._count.comments !== 1 ? "s" : ""}</p>
              </td>
              <td className="px-4 py-3"><CategoryBadge category={t.category} /></td>
              <td className="px-4 py-3"><PriorityBadge priority={t.priority} /></td>
              <td className="px-4 py-3"><StatusBadge status={t.status} /></td>
              <td className="px-4 py-3 text-gray-600">{t.assignedTo?.name ?? <span className="text-gray-300">Unassigned</span>}</td>
              <td className="px-4 py-3 text-gray-400">{new Date(t.createdAt).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
