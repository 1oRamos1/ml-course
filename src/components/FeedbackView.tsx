import type { Feedback } from "@/lib/feedback-schema";

const VERDICT = {
  mastered: { label: "שולט/ת", cls: "bg-good-soft text-good" },
  almost: { label: "כמעט שם", cls: "bg-warn-soft text-warn" },
  not_yet: { label: "עוד לא", cls: "bg-bad-soft text-bad" },
} as const;

const SEVERITY = {
  critical: { label: "קריטי", cls: "text-bad" },
  major: { label: "חשוב", cls: "text-warn" },
  minor: { label: "קטן", cls: "text-muted" },
} as const;

export function FeedbackView({ feedback, title = "משוב מ-Claude" }: { feedback: Feedback; title?: string }) {
  const v = VERDICT[feedback.verdict];
  return (
    <section className="card space-y-4 p-4 sm:p-5" aria-live="polite">
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="text-lg font-bold">{title}</h3>
        <span className={`rounded-full px-3 py-0.5 text-sm font-medium ${v.cls}`}>{v.label}</span>
        <span className="ms-auto text-2xl font-bold tabular-nums">
          {feedback.score}
          <span className="text-sm font-normal text-muted">/100</span>
        </span>
      </div>
      <p>{feedback.summary}</p>

      <div>
        <h4 className="mb-2 text-sm font-medium text-muted">לפי קריטריונים</h4>
        <ul className="space-y-2">
          {feedback.criteria.map((c, i) => (
            <li key={i} className="rounded-lg bg-surface-2 px-3 py-2">
              <div className="flex items-center gap-2">
                <span className="font-medium">{c.name}</span>
                <span className="ms-auto flex gap-0.5" aria-label={`${c.score} מתוך 4`}>
                  {[0, 1, 2, 3].map((n) => (
                    <span key={n} className={`h-2 w-5 rounded-full ${n < c.score ? "bg-accent" : "bg-border"}`} />
                  ))}
                </span>
              </div>
              <p className="mt-1 text-sm text-muted">{c.comment}</p>
            </li>
          ))}
        </ul>
      </div>

      {feedback.strengths.length > 0 && (
        <div>
          <h4 className="mb-1 text-sm font-medium text-good">מה עבד</h4>
          <ul className="list-disc space-y-1 ps-5 text-sm">
            {feedback.strengths.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      )}

      {feedback.issues.length > 0 && (
        <div>
          <h4 className="mb-1 text-sm font-medium text-warn">מה לתקן</h4>
          <ul className="space-y-2 text-sm">
            {feedback.issues.map((s, i) => (
              <li key={i} className="rounded-lg border border-border px-3 py-2">
                <span className={`me-2 text-xs font-bold ${SEVERITY[s.severity].cls}`}>{SEVERITY[s.severity].label}</span>
                {s.problem}
                <div className="mt-1 text-muted">← {s.fix}</div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="rounded-lg bg-accent-soft px-3 py-2 text-sm">
        <span className="font-bold">הצעד הבא: </span>
        {feedback.next_step}
      </div>
      <div className="text-sm text-muted">
        <span className="font-medium">בראיון או מול לקוח: </span>
        {feedback.interview_angle}
      </div>
    </section>
  );
}
