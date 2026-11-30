"use client";

import { z } from "zod";
import { structuredCall, tag } from "./claude";
import { type Feedback, type FeedbackRequest, FeedbackSchema } from "./feedback-schema";
import { FEEDBACK_SYSTEM, INTERVIEW_SYSTEM, feedbackUserPrompt } from "./prompts";

export interface InterviewReq {
  category: string;
  question: string;
  keyPoints: string[];
  transcript: { role: "interviewer" | "candidate"; text: string }[];
}

const FollowUpSchema = z.object({ question: z.string().describe("One follow-up interview question in Hebrew") });

function interviewPrompt(req: InterviewReq, mode: "followup" | "grade"): string {
  const transcript = req.transcript.map((t) => (t.role === "interviewer" ? `Interviewer: ${t.text}` : tag("candidate_answer", t.text))).join("\n\n");
  return [
    `Category: ${req.category}`,
    `Main question: ${req.question}`,
    tag("key_points_for_interviewer_only", req.keyPoints.map((k) => `- ${k}`).join("\n")),
    tag("transcript", transcript),
    mode === "followup" ? "Mode: follow-up. Ask the next follow-up question." : "Mode: grade. Grade the whole exchange.",
  ].join("\n\n");
}

export const api = {
  feedback: (req: FeedbackRequest): Promise<Feedback> =>
    structuredCall({
      system: FEEDBACK_SYSTEM,
      user: feedbackUserPrompt(req),
      schema: FeedbackSchema,
      effort: req.kind === "project" ? "high" : undefined,
    }),

  interviewFollowUp: async (req: InterviewReq): Promise<string> => {
    const { question } = await structuredCall({
      system: INTERVIEW_SYSTEM,
      user: interviewPrompt(req, "followup"),
      schema: FollowUpSchema,
      maxTokens: 4000,
      effort: "low",
    });
    return question;
  },

  interviewGrade: (req: InterviewReq): Promise<Feedback> =>
    structuredCall({ system: INTERVIEW_SYSTEM, user: interviewPrompt(req, "grade"), schema: FeedbackSchema }),
};
