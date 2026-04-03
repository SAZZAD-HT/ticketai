import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export type ClassificationResult = {
  category: "BUG" | "FEATURE_REQUEST" | "BILLING" | "ACCOUNT" | "GENERAL_INQUIRY";
  priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  reason: string;
};

const FALLBACK: ClassificationResult = {
  category: "GENERAL_INQUIRY",
  priority: "MEDIUM",
  reason: "Could not classify automatically.",
};

export async function classifyTicket(
  title: string,
  description: string
): Promise<ClassificationResult> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = `You are a support ticket classifier. Classify the following ticket.

Categories (pick exactly one): BUG, FEATURE_REQUEST, BILLING, ACCOUNT, GENERAL_INQUIRY
Priorities (pick exactly one): LOW, MEDIUM, HIGH, CRITICAL

Title: ${title}
Description: ${description}

Respond with valid JSON only, no markdown, no explanation:
{"category": "...", "priority": "...", "reason": "one sentence explaining your choice"}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();
    const clean = text.replace(/^```json?\n?/, "").replace(/\n?```$/, "");
    const parsed = JSON.parse(clean) as ClassificationResult;

    const validCategories = ["BUG", "FEATURE_REQUEST", "BILLING", "ACCOUNT", "GENERAL_INQUIRY"];
    const validPriorities = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

    if (!validCategories.includes(parsed.category) || !validPriorities.includes(parsed.priority)) {
      return FALLBACK;
    }
    return parsed;
  } catch {
    return FALLBACK;
  }
}
