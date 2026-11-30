import { NextResponse } from "next/server";
import { z } from "zod";
import { structuredCall, tag } from "@/lib/claude";
import { FeedbackSchema, InterviewRequestSchema } from "@/lib/feedback-schema";
import { INTERVIEW_SYSTEM } from "@/lib/prompts";
import { errorResponse, parseBody } from "@/lib/route-utils";

export const maxDuration = 120;

const FollowUpSchema = z.object({ question: z.string().describe("One follow-up interview question in Hebrew") });

export async function POST(req: Request) {
  try {
    const body = await parseBody(req, InterviewRequestSchema);
    const transcript = body.transcript.map((t) => (t.role === "interviewer" ? `Interviewer: ${t.text}` : tag("candidate_answer", t.text))).join("\n\n");
    const user = [
      `Category: ${body.category}`,
      `Main question: ${body.question}`,
      tag("key_points_for_interviewer_only", body.keyPoints.map((k) => `- ${k}`).join("\n")),
      tag("transcript", transcript),
      body.action === "followup" ? "Mode: follow-up. Ask the next follow-up question." : "Mode: grade. Grade the whole exchange.",
    ].join("\n\n");

    if (body.action === "followup") {
      const { question } = await structuredCall({ system: INTERVIEW_SYSTEM, user, schema: FollowUpSchema, maxTokens: 4000, effort: "low" });
      return NextResponse.json({ question });
    }
    const feedback = await structuredCall({ system: INTERVIEW_SYSTEM, user, schema: FeedbackSchema });
    return NextResponse.json({ feedback });
  } catch (err) {
    return errorResponse(err);
  }
}
