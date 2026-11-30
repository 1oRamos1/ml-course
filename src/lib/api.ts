"use client";

import type { Feedback, FeedbackRequest } from "./feedback-schema";

async function post<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((json as { error?: string }).error || `שגיאה ${res.status}`);
  return json as T;
}

export const api = {
  feedback: (req: FeedbackRequest) => post<{ feedback: Feedback }>("/api/feedback", req).then((r) => r.feedback),
  hint: (req: { title: string; task: string; code: string; testReport?: string; hintsAlreadyShown: string[] }) =>
    post<{ hint: string }>("/api/hint", req).then((r) => r.hint),
  interviewFollowUp: (req: InterviewReq) => post<{ question: string }>("/api/interview", { ...req, action: "followup" }).then((r) => r.question),
  interviewGrade: (req: InterviewReq) => post<{ feedback: Feedback }>("/api/interview", { ...req, action: "grade" }).then((r) => r.feedback),
};

export interface InterviewReq {
  category: string;
  question: string;
  keyPoints: string[];
  transcript: { role: "interviewer" | "candidate"; text: string }[];
}
