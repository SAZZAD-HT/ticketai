"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Comment = {
  id: string;
  body: string;
  createdAt: Date | string;
  author: { name: string; role: string };
};

export default function CommentThread({ ticketId, comments }: { ticketId: string; comments: Comment[] }) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setLoading(true);
    await fetch(`/api/tickets/${ticketId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body }),
    });
    setBody("");
    setLoading(false);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-gray-700">Comments ({comments.length})</h3>
      <div className="space-y-3">
        {comments.map((c) => (
          <div key={c.id} className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm font-medium text-gray-800">{c.author.name}</span>
              <span className="text-xs text-gray-400 capitalize">{c.author.role.toLowerCase()}</span>
              <span className="text-xs text-gray-300 ml-auto">{new Date(c.createdAt).toLocaleString()}</span>
            </div>
            <p className="text-sm text-gray-700 whitespace-pre-wrap">{c.body}</p>
          </div>
        ))}
        {comments.length === 0 && <p className="text-sm text-gray-400">No comments yet.</p>}
      </div>
      <form onSubmit={handleSubmit} className="space-y-2">
        <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3}
          className="w-full rounded-md border-gray-300 text-sm focus:ring-indigo-500 focus:border-indigo-500"
          placeholder="Add a comment…" />
        <button type="submit" disabled={loading || !body.trim()}
          className="px-4 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors">
          {loading ? "Posting…" : "Post Comment"}
        </button>
      </form>
    </div>
  );
}
