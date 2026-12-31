import { PrismaClient, Role, Category, Priority, Status } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const db = new PrismaClient({ adapter });

async function main() {
  // Demo accounts include an admin, so the password must never be a public default.
  const seedPassword = process.env.SEED_PASSWORD;
  if (!seedPassword || seedPassword.length < 12) {
    throw new Error("Set SEED_PASSWORD (at least 12 characters) before seeding.");
  }
  const hash = (p: string) => bcrypt.hash(p, 10);

  // Users
  const admin = await db.user.upsert({
    where: { email: "admin@ticketai.com" },
    update: {},
    create: { name: "Alice Admin", email: "admin@ticketai.com", password: await hash(seedPassword), role: Role.ADMIN },
  });
  const supervisor = await db.user.upsert({
    where: { email: "supervisor@ticketai.com" },
    update: {},
    create: { name: "Sam Supervisor", email: "supervisor@ticketai.com", password: await hash(seedPassword), role: Role.SUPERVISOR },
  });
  const agent1 = await db.user.upsert({
    where: { email: "agent1@ticketai.com" },
    update: {},
    create: { name: "Andy Agent", email: "agent1@ticketai.com", password: await hash(seedPassword), role: Role.AGENT },
  });
  const agent2 = await db.user.upsert({
    where: { email: "agent2@ticketai.com" },
    update: {},
    create: { name: "Betty Agent", email: "agent2@ticketai.com", password: await hash(seedPassword), role: Role.AGENT },
  });
  const customer1 = await db.user.upsert({
    where: { email: "customer1@ticketai.com" },
    update: {},
    create: { name: "Chris Customer", email: "customer1@ticketai.com", password: await hash(seedPassword), role: Role.CUSTOMER },
  });
  const customer2 = await db.user.upsert({
    where: { email: "customer2@ticketai.com" },
    update: {},
    create: { name: "Diana Customer", email: "customer2@ticketai.com", password: await hash(seedPassword), role: Role.CUSTOMER },
  });

  // Tickets
  const tickets = [
    { title: "Login page crashes on mobile", description: "When I try to log in on my iPhone 14, the page goes white and nothing happens.", category: Category.BUG, priority: Priority.CRITICAL, status: Status.OPEN, userId: customer1.id, agentId: agent1.id, aiReason: "Describes a software defect causing a crash." },
    { title: "Refund not processed after 7 days", description: "I requested a refund on March 20th but still haven't received it. Order #48291.", category: Category.BILLING, priority: Priority.HIGH, status: Status.IN_PROGRESS, userId: customer2.id, agentId: agent2.id, aiReason: "Financial issue related to refund processing." },
    { title: "Add dark mode to dashboard", description: "It would be great to have a dark mode option. My eyes hurt after long sessions.", category: Category.FEATURE_REQUEST, priority: Priority.LOW, status: Status.OPEN, userId: customer1.id, agentId: null, aiReason: "Requesting a new UI feature." },
    { title: "Cannot update email address", description: "The account settings page says my email was updated but it still shows the old one.", category: Category.ACCOUNT, priority: Priority.MEDIUM, status: Status.OPEN, userId: customer2.id, agentId: agent1.id, aiReason: "Account data inconsistency issue." },
    { title: "How do I export my data?", description: "Is there a way to export all my tickets as a CSV or PDF?", category: Category.GENERAL_INQUIRY, priority: Priority.LOW, status: Status.RESOLVED, userId: customer1.id, agentId: agent2.id, aiReason: "General question about product functionality." },
    { title: "Payment gateway timeout errors", description: "Getting 504 timeouts when trying to complete checkout. This has been happening since yesterday.", category: Category.BUG, priority: Priority.CRITICAL, status: Status.IN_PROGRESS, userId: customer2.id, agentId: agent1.id, aiReason: "Technical error in payment flow." },
    { title: "Double charged on last invoice", description: "My credit card was charged twice for invoice INV-20240315. Please refund the duplicate.", category: Category.BILLING, priority: Priority.HIGH, status: Status.RESOLVED, userId: customer1.id, agentId: agent2.id, aiReason: "Duplicate billing/financial error." },
    { title: "Add CSV import for bulk tickets", description: "We have hundreds of legacy tickets to migrate. A CSV import feature would save us hours.", category: Category.FEATURE_REQUEST, priority: Priority.MEDIUM, status: Status.CLOSED, userId: customer2.id, agentId: null, aiReason: "Feature request for bulk data operations." },
    { title: "Password reset email not arriving", description: "I requested a password reset 30 minutes ago but the email never came. Checked spam too.", category: Category.ACCOUNT, priority: Priority.HIGH, status: Status.OPEN, userId: customer1.id, agentId: agent1.id, aiReason: "Account access issue related to email delivery." },
    { title: "What are your SLA response times?", description: "Can you tell me what your standard SLA is for critical vs normal tickets?", category: Category.GENERAL_INQUIRY, priority: Priority.LOW, status: Status.CLOSED, userId: customer2.id, agentId: agent2.id, aiReason: "General question about service policies." },
  ];

  for (const t of tickets) {
    await db.ticket.create({ data: t });
  }

  // Comments on first ticket
  const firstTicket = await db.ticket.findFirst({ where: { title: "Login page crashes on mobile" } });
  if (firstTicket) {
    await db.comment.createMany({
      data: [
        { body: "Thanks for reporting this. Can you confirm which browser version?", userId: agent1.id, ticketId: firstTicket.id },
        { body: "Safari 17.2. It works fine on Chrome though.", userId: customer1.id, ticketId: firstTicket.id },
      ],
    });
  }

  console.log("✅ Seed complete");
  console.log("Accounts (password: your SEED_PASSWORD value):");
  console.log("  admin@ticketai.com        — Admin");
  console.log("  supervisor@ticketai.com   — Supervisor");
  console.log("  agent1@ticketai.com       — Agent");
  console.log("  agent2@ticketai.com       — Agent");
  console.log("  customer1@ticketai.com    — Customer");
  console.log("  customer2@ticketai.com    — Customer");
}

main().catch(console.error).finally(() => db.$disconnect());
