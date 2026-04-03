"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const result = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);
    if (result?.error) {
      setError("Invalid email or password.");
    } else {
      router.push("/dashboard");
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
      <div className="flex items-center gap-2 mb-6">
        <div className="w-8 h-8 rounded-md bg-indigo-600 flex items-center justify-center text-white font-bold">T</div>
        <span className="text-xl font-semibold text-gray-900">TicketAI</span>
      </div>
      <h1 className="text-xl font-semibold text-gray-900 mb-1">Sign in</h1>
      <p className="text-sm text-gray-500 mb-6">Enter your email and password to continue.</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border-gray-300 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm"
            placeholder="you@example.com" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-md border-gray-300 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm" required />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={loading}
          className="w-full bg-indigo-600 text-white rounded-md py-2 text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors">
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="mt-4 text-sm text-gray-500 text-center">
        No account? <Link href="/register" className="text-indigo-600 hover:underline">Create one</Link>
      </p>

      <div className="mt-6 pt-4 border-t border-gray-100">
        <p className="text-xs text-gray-400 font-medium mb-2">Demo accounts (password: password123)</p>
        <div className="space-y-1 text-xs text-gray-500">
          <p>admin@ticketai.com — Admin</p>
          <p>supervisor@ticketai.com — Supervisor</p>
          <p>agent1@ticketai.com — Agent</p>
          <p>customer1@ticketai.com — Customer</p>
        </div>
      </div>
    </div>
  );
}
