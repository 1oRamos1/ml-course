"use client";

import Link from "next/link";
import { useState } from "react";
import { PROJECTS, phaseLabel } from "@/content";
import { FeedbackView } from "@/components/FeedbackView";
import { Callout, ErrorBox } from "@/components/ui";
import { api } from "@/lib/api";
import { updateProject, useHydrated, useProgress } from "@/lib/progress";

const FIELDS = [
  { key: "what", label: "מה בניתם", placeholder: "תיאור קצר: מה המערכת עושה, למי, ומה נוסף בשלב הזה", rows: 4, code: false },
  { key: "decisions", label: "החלטות ונימוקים", placeholder: "מה בחרתם ולמה (מודל, chunking, DB...). מה ניסיתם ולא עבד", rows: 4, code: false },
  { key: "evidence", label: "מדידה ותוצאות", placeholder: "מספרים: ציון evals, recall@k, latency, עלות לפנייה, מספר משתמשים", rows: 3, code: false },
  { key: "code", label: "קוד מרכזי (אופציונלי)", placeholder: "הדביקו את הקטע החשוב ביותר: הלולאה, ה-prompt, ה-pipeline", rows: 8, code: true },
  { key: "links", label: "קישורים (אופציונלי)", placeholder: "ריפו, דמו, מסמך. Claude לא פותח קישורים, אבל הם נשמרים כאן לתיק העבודות", rows: 2, code: false },
] as const;

export function ProjectView({ id }: { id: string }) {
  // The draft lives in localStorage, so mount the form only once it can be read.
  return useHydrated() ? <ProjectInner id={id} /> : null;
}

function ProjectInner({ id }: { id: string }) {
  const project = PROJECTS.find((x) => x.id === id)!;
  const p = useProgress();
  const saved = p.projects[id];
  const [form, setForm] = useState<Record<string, string>>(() => saved?.submission ?? {});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function set(key: string, v: string) {
    const next = { ...form, [key]: v };
    setForm(next);
    updateProject(id, (x) => ({ ...x, submission: next }));
  }

  const filled = Object.values(form).join("").trim().length;

  async function submit() {
    setLoading(true);
    setError(null);
    try {
      const fb = await api.feedback({
        kind: "project",
        phaseTitle: phaseLabel(project.phase),
        title: project.title,
        description: project.description,
        items: project.items,
        done: project.done,
        submission: form,
      });
      updateProject(id, (x) => ({ ...x, reviews: [...(x.reviews ?? []), { at: Date.now(), feedback: fb }] }));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const reviews = saved?.reviews ?? [];
  const last = reviews.at(-1);

  return (
    <div className="space-y-5">
      <div>
        <Link href="/projects" className="text-sm text-muted hover:text-text">
          → כל הפרויקטים
        </Link>
        <h1 className="mt-1 text-2xl font-bold">{project.title}</h1>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className="chip">{phaseLabel(project.phase)}</span>
          {project.timebox && <span className="chip">{project.timebox}</span>}
        </div>
      </div>

      <section className="card space-y-3 p-5">
        <p>{project.description}</p>
        <div>
          <h2 className="mb-1 font-bold">מה צריך לבנות</h2>
          <ul className="list-disc space-y-1 ps-5">
            {project.items.map((i, n) => (
              <li key={n}>{i}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl bg-good-soft px-4 py-3 text-sm">
          <strong>סיימתם כש: </strong>
          {project.done}
        </div>
      </section>

      <section className="card space-y-4 p-5">
        <h2 className="font-bold">ההגשה שלכם</h2>
        {FIELDS.map((f) => (
          <div key={f.key}>
            <label htmlFor={f.key} className="mb-1 block text-sm font-medium">
              {f.label}
            </label>
            <textarea
              id={f.key}
              rows={f.rows}
              dir={f.code ? "ltr" : undefined}
              className={`w-full rounded-xl border border-border p-3 outline-none focus:border-accent ${f.code ? "code bg-code text-left text-sm" : "bg-surface"}`}
              placeholder={f.placeholder}
              value={form[f.key] ?? ""}
              onChange={(e) => set(f.key, e.target.value)}
            />
          </div>
        ))}
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn btn-primary" onClick={submit} disabled={loading || filled < 80}>
            {loading ? "Claude בודק את ההגשה (עד דקה)..." : reviews.length ? "הגשה מחודשת לביקורת" : "הגשה לביקורת"}
          </button>
          <span className="text-sm text-muted">{filled < 80 ? "מלאו לפחות את 'מה בניתם' ו'מדידה'" : "הטיוטה נשמרת אוטומטית"}</span>
        </div>
        {error && <ErrorBox message={error} />}
      </section>

      {last && <FeedbackView feedback={last.feedback} title={`ביקורת #${reviews.length}`} />}

      {reviews.length > 1 && (
        <section className="card p-5">
          <h2 className="mb-2 font-bold">היסטוריית ציונים</h2>
          <ol className="flex flex-wrap gap-2 text-sm">
            {reviews.map((r, i) => (
              <li key={r.at} className="chip tabular-nums">
                #{i + 1}: {r.feedback.score}
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
