"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Role } from "@/app/generated/prisma/client";

type User = { id: string; name: string; email: string; role: Role; createdAt: Date | string };

export default function UserTable({ users, currentUserId }: { users: User[]; currentUserId: string }) {
  const router = useRouter();

  async function changeRole(userId: string, role: Role) {
    await fetch(`/api/admin/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    router.refresh();
  }

  async function deleteUser(userId: string) {
    if (!confirm("Delete this user? This cannot be undone.")) return;
    await fetch(`/api/admin/users/${userId}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200">
      <table className="w-full text-sm">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left font-medium text-gray-500">Name</th>
            <th className="px-4 py-3 text-left font-medium text-gray-500">Email</th>
            <th className="px-4 py-3 text-left font-medium text-gray-500">Role</th>
            <th className="px-4 py-3 text-left font-medium text-gray-500">Joined</th>
            <th className="px-4 py-3 text-left font-medium text-gray-500">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-100">
          {users.map((u) => (
            <tr key={u.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 font-medium text-gray-800">{u.name}</td>
              <td className="px-4 py-3 text-gray-500">{u.email}</td>
              <td className="px-4 py-3">
                <select defaultValue={u.role} disabled={u.id === currentUserId}
                  onChange={(e) => changeRole(u.id, e.target.value as Role)}
                  className="rounded-md border-gray-300 text-xs focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-50 disabled:text-gray-400">
                  {(["ADMIN", "SUPERVISOR", "AGENT", "CUSTOMER"] as Role[]).map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </td>
              <td className="px-4 py-3 text-gray-400">{new Date(u.createdAt).toLocaleDateString()}</td>
              <td className="px-4 py-3">
                {u.id !== currentUserId && (
                  <button onClick={() => deleteUser(u.id)}
                    className="text-xs text-red-500 hover:text-red-700 transition-colors">
                    Delete
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
