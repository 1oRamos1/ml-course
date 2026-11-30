import { NextResponse } from "next/server";
import { structuredCall } from "@/lib/claude";
import { FeedbackRequestSchema, FeedbackSchema } from "@/lib/feedback-schema";
import { FEEDBACK_SYSTEM, feedbackUserPrompt } from "@/lib/prompts";
import { errorResponse, parseBody } from "@/lib/route-utils";

export const maxDuration = 120;

export async function POST(req: Request) {
  try {
    const body = await parseBody(req, FeedbackRequestSchema);
    const feedback = await structuredCall({
      system: FEEDBACK_SYSTEM,
      user: feedbackUserPrompt(body),
      schema: FeedbackSchema,
      effort: body.kind === "project" ? "high" : undefined,
    });
    return NextResponse.json({ feedback });
  } catch (err) {
    return errorResponse(err);
  }
}
