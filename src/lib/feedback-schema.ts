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

/** Plain TypeScript request types: the app is static, so there is no server-side validation step. */
export type FeedbackRequest =
  | {
      kind: "review";
      lessonTitle: string;
      title: string;
      scenario: string;
      artifactLabel: string;
      artifact: string;
      prompt: string;
      referenceIssues: string[];
      answer: string;
    }
  | {
      kind: "design";
      lessonTitle: string;
      title: string;
      scenario: string;
      prompt: string;
      rubric: string[];
      sample: string;
      answer: string;
    }
  | {
      kind: "project";
      moduleTitle: string;
      title: string;
      brief: string;
      deliverables: string[];
      rubric: string[];
      submission: string;
    };
