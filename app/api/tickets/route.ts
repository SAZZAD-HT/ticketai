import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { classifyTicket } from "@/lib/gemini";
import { Category, Priority, Status } from "@/app/generated/prisma/client";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") as Status | null;
  const category = searchParams.get("category") as Category | null;
  const priority = searchParams.get("priority") as Priority | null;

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (category) where.category = category;
  if (priority) where.priority = priority;

  if (session.user.role === "CUSTOMER") where.userId = session.user.id;
  if (session.user.role === "AGENT") where.agentId = session.user.id;

  const tickets = await db.ticket.findMany({
    where,
    include: {
      submittedBy: { select: { id: true, name: true, email: true } },
      assignedTo: { select: { id: true, name: true, email: true } },
      _count: { select: { comments: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(tickets);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user.role !== "CUSTOMER") {
    return NextResponse.json({ error: "Only customers can submit tickets" }, { status: 403 });
  }

  const { title, description } = await req.json();
  if (!title || !description) {
    return NextResponse.json({ error: "Title and description required" }, { status: 400 });
  }

  const ai = await classifyTicket(title, description);

  const ticket = await db.ticket.create({
    data: {
      title,
      description,
      category: ai.category,
      priority: ai.priority,
      aiReason: ai.reason,
      userId: session.user.id,
    },
    include: {
      submittedBy: { select: { id: true, name: true, email: true } },
      assignedTo: { select: { id: true, name: true, email: true } },
    },
  });

  return NextResponse.json(ticket, { status: 201 });
}
