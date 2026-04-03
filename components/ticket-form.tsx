"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CategoryBadge, PriorityBadge } from "@/components/badges";
import { Category, Priority } from "@/app/generated/prisma/client";

export default function TicketForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<{ category: Category; priority: Priority; reason: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description }),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Failed to submit ticket.");
      return;
    }

    setPreview({ category: data.category, priority: data.priority, reason: data.aiReason });
    setTimeout(() => router.push(`/tickets/${data.id}`), 2000);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-2xl">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
        <input type="text" value={title} onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-md border-gray-300 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm"
          placeholder="Brief summary of your issue" required />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={6}
          className="w-full rounded-md border-gray-300 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm"
          placeholder="Describe your issue in detail…" required />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {preview && (
        <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-100">
          <p className="text-sm font-medium text-indigo-900 mb-2">AI Classification Result</p>
          <div className="flex items-center gap-2 mb-1">
            <CategoryBadge category={preview.category} />
            <PriorityBadge priority={preview.priority} />
          </div>
          <p className="text-xs text-indigo-700 mt-1">{preview.reason}</p>
          <p className="text-xs text-indigo-400 mt-2">Redirecting to ticket…</p>
        </div>
      )}

      <button type="submit" disabled={loading || !!preview}
        className="bg-indigo-600 text-white px-6 py-2 rounded-md text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors">
        {loading ? "Classifying with AI…" : "Submit Ticket"}
      </button>
    </form>
  );
}
