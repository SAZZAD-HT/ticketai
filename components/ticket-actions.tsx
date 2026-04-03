"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Status } from "@/app/generated/prisma/client";

type Props = {
  ticket: { id: string; status: Status; agentId: string | null };
  role: string;
  agents: { id: string; name: string }[];
};

export default function TicketActions({ ticket, role, agents }: Props) {
  const router = useRouter();
  const [status, setStatus] = useState(ticket.status);
  const [agentId, setAgentId] = useState(ticket.agentId ?? "");
  const [saving, setSaving] = useState(false);

  const canChangeStatus = role !== "CUSTOMER";
  const canAssign = role === "SUPERVISOR" || role === "ADMIN";

  async function save() {
    setSaving(true);
    const body: Record<string, unknown> = { status };
    if (canAssign) body.agentId = agentId || null;
    await fetch(`/api/tickets/${ticket.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setSaving(false);
    router.refresh();
  }

  if (!canChangeStatus && !canAssign) return null;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
      <h3 className="text-sm font-semibold text-gray-700">Manage Ticket</h3>
      <div className="flex flex-wrap gap-4">
        {canChangeStatus && (
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value as Status)}
              className="rounded-md border-gray-300 text-sm focus:ring-indigo-500 focus:border-indigo-500">
              {(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"] as Status[]).map((s) => (
                <option key={s} value={s}>{s.replace("_", " ")}</option>
              ))}
            </select>
          </div>
        )}
        {canAssign && (
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Assign Agent</label>
            <select value={agentId} onChange={(e) => setAgentId(e.target.value)}
              className="rounded-md border-gray-300 text-sm focus:ring-indigo-500 focus:border-indigo-500">
              <option value="">Unassigned</option>
              {agents.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          </div>
        )}
      </div>
      <button onClick={save} disabled={saving}
        className="px-4 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors">
        {saving ? "Saving…" : "Save Changes"}
      </button>
    </div>
  );
}
