import { NextResponse } from "next/server";
import { z } from "zod";
import { structuredCall, tag } from "@/lib/claude";
import { HintRequestSchema } from "@/lib/feedback-schema";
import { HINT_SYSTEM } from "@/lib/prompts";
import { errorResponse, parseBody } from "@/lib/route-utils";

export const maxDuration = 60;

const HintSchema = z.object({ hint: z.string().describe("One Socratic hint in Hebrew, 1-3 sentences") });

export async function POST(req: Request) {
  try {
    const body = await parseBody(req, HintRequestSchema);
    const user = [
      `Exercise: ${body.title}`,
      tag("task", body.task),
      body.testReport ? tag("test_results", body.testReport) : "",
      tag("hints_already_shown", body.hintsAlreadyShown.join("\n") || "(none)"),
      tag("learner_code", body.code || "(empty)"),
    ].join("\n\n");
    const { hint } = await structuredCall({ system: HINT_SYSTEM, user, schema: HintSchema, maxTokens: 4000, effort: "low" });
    return NextResponse.json({ hint });
  } catch (err) {
    return errorResponse(err);
  }
}
