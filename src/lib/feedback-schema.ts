import { z } from "zod";

/**
 * The structured feedback Claude returns for every kind of submission.
 * It follows Hattie & Timperley's three feedback questions:
 * where am I going (criteria), how am I going (scores, strengths, issues), where to next (next_step).
 */
export const FeedbackSchema = z.object({
  score: z.number().int().describe("Overall score 0-100"),
  verdict: z.enum(["mastered", "almost", "not_yet"]).describe("mastered >= 85, almost 60-84, not_yet < 60"),
  summary: z.string().describe("Two or three sentences in Hebrew: the overall picture"),
  criteria: z
    .array(
      z.object({
        name: z.string().describe("Criterion name in Hebrew"),
        score: z.number().int().describe("0-4: 0 missing, 1 weak, 2 partial, 3 good, 4 excellent"),
        comment: z.string().describe("One specific sentence in Hebrew tied to the submission"),
      }),
    )
    .describe("3-6 rubric criteria"),
  strengths: z.array(z.string()).describe("1-3 specific things done well, in Hebrew"),
  issues: z
    .array(
      z.object({
        severity: z.enum(["critical", "major", "minor"]),
        problem: z.string().describe("What is wrong, in Hebrew, quoting the submission where possible"),
        fix: z.string().describe("A concrete way to fix it, in Hebrew. Guide; do not hand over a full solution"),
      }),
    )
    .describe("0-5 issues, most severe first"),
  next_step: z.string().describe("The single most useful thing to do next, in Hebrew"),
  interview_angle: z.string().describe("How an interviewer or customer might probe this topic, and what a strong answer includes. Hebrew, 1-2 sentences"),
});

export type Feedback = z.infer<typeof FeedbackSchema>;

export const FeedbackRequestSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("explain"),
    phaseTitle: z.string().max(200),
    term: z.string().max(200),
    referenceDefinition: z.string().max(4000),
    answer: z.string().min(1).max(6000),
  }),
  z.object({
    kind: z.literal("exercise"),
    phaseTitle: z.string().max(200),
    title: z.string().max(300),
    task: z.string().max(6000),
    referenceSolution: z.string().max(20000),
    code: z.string().min(1).max(30000),
    testReport: z.string().max(10000).optional(),
  }),
  z.object({
    kind: z.literal("project"),
    phaseTitle: z.string().max(200),
    title: z.string().max(300),
    description: z.string().max(6000),
    items: z.array(z.string().max(1000)).max(20),
    done: z.string().max(2000),
    submission: z.record(z.string(), z.string().max(30000)),
  }),
]);

export type FeedbackRequest = z.infer<typeof FeedbackRequestSchema>;

export const HintRequestSchema = z.object({
  title: z.string().max(300),
  task: z.string().max(6000),
  code: z.string().max(30000),
  testReport: z.string().max(10000).optional(),
  hintsAlreadyShown: z.array(z.string().max(2000)).max(10),
});

export const InterviewRequestSchema = z.object({
  action: z.enum(["followup", "grade"]),
  category: z.string().max(100),
  question: z.string().max(2000),
  keyPoints: z.array(z.string().max(1000)).max(20),
  transcript: z
    .array(z.object({ role: z.enum(["interviewer", "candidate"]), text: z.string().max(8000) }))
    .min(1)
    .max(20),
});
