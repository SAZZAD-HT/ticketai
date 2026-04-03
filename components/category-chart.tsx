"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

type CategoryCount = { category: string; count: number };

const COLORS: Record<string, string> = {
  BUG: "#ef4444",
  FEATURE_REQUEST: "#8b5cf6",
  BILLING: "#f59e0b",
  ACCOUNT: "#3b82f6",
  GENERAL_INQUIRY: "#6b7280",
};

const LABELS: Record<string, string> = {
  BUG: "Bug",
  FEATURE_REQUEST: "Feature",
  BILLING: "Billing",
  ACCOUNT: "Account",
  GENERAL_INQUIRY: "General",
};

export default function CategoryChart({ data }: { data: CategoryCount[] }) {
  const formatted = data.map((d) => ({ ...d, label: LABELS[d.category] ?? d.category }));
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">Tickets by AI Category</h3>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={formatted} barSize={32}>
          <XAxis dataKey="label" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip />
          <Bar dataKey="count" radius={[4, 4, 0, 0]}>
            {formatted.map((entry) => (
              <Cell key={entry.category} fill={COLORS[entry.category] ?? "#6366f1"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
