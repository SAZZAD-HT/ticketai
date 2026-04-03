import { Ticket, Clock, CheckCircle, XCircle } from "lucide-react";

type Stats = { open: number; inProgress: number; resolved: number; closed: number };

export default function StatsCards({ stats }: { stats: Stats }) {
  const cards = [
    { label: "Open", value: stats.open, icon: Ticket, color: "text-yellow-600", bg: "bg-yellow-50" },
    { label: "In Progress", value: stats.inProgress, icon: Clock, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Resolved", value: stats.resolved, icon: CheckCircle, color: "text-green-600", bg: "bg-green-50" },
    { label: "Closed", value: stats.closed, icon: XCircle, color: "text-gray-600", bg: "bg-gray-50" },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-gray-500">{card.label}</p>
            <div className={`w-8 h-8 rounded-lg ${card.bg} flex items-center justify-center`}>
              <card.icon className={`w-4 h-4 ${card.color}`} />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{card.value}</p>
        </div>
      ))}
    </div>
  );
}
