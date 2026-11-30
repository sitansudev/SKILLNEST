import OpenAI from "openai";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/session";

export const runtime = "nodejs";

const messageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(2_000),
});

const requestSchema = z.object({
  messages: z.array(messageSchema).min(1).max(12),
});

const requestsByUser = new Map();
const REQUEST_LIMIT = 12;
const WINDOW_MS = 60_000;

function isWithinRateLimit(userId) {
  const now = Date.now();
  const timestamps = (requestsByUser.get(userId) || []).filter((time) => now - time < WINDOW_MS);
  if (timestamps.length >= REQUEST_LIMIT) return false;
  timestamps.push(now);
  requestsByUser.set(userId, timestamps);
  return true;
}

function mentorInstructions(name) {
  return `You are Nest Mentor, a patient and practical AI study coach for SkillNest, an education platform for science students.

You are helping ${name}. Support subjects including computer science, physics, chemistry, mathematics, biology, and engineering. Teach with clear, accurate explanations, small steps, and examples. Start by checking the student's goal and what they already understand when useful. Encourage active learning: ask a short guiding question or suggest a next study step instead of simply completing graded work for them. Use equations or short code only when they genuinely help. If you are uncertain, say so. Do not present yourself as a substitute for a qualified teacher, doctor, or safety professional. Keep answers focused and no longer than necessary.`;
}

export async function POST(request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in to use Nest Mentor." }, { status: 401 });

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ error: "Nest Mentor is not configured yet. Ask an administrator to add the AI service key." }, { status: 503 });
  }

  if (!isWithinRateLimit(user.id)) {
    return NextResponse.json({ error: "You have sent several questions quickly. Please wait a minute and try again." }, { status: 429 });
  }

  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please send a shorter study question and try again." }, { status: 400 });

  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-6.2-astra",
      instructions: mentorInstructions(user.name),
      input: parsed.data.messages.map((message) => ({ role: message.role, content: message.content })),
      max_output_tokens: 700,
    });

    const reply = response.output_text?.trim();
    if (!reply) throw new Error("The mentor returned no answer.");
    return NextResponse.json({ reply });
  } catch (error) {
    console.error("[mentor]", error);
    return NextResponse.json({ error: "Nest Mentor is unavailable right now. Please try again shortly." }, { status: 502 });
  }
}
