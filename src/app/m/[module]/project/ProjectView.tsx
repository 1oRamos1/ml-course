"use client";

import Link from "next/link";
import { useState } from "react";
import { getModule } from "@/content/course";
import { FeedbackView } from "@/components/FeedbackView";
import { ModuleSidebar } from "@/components/ModuleSidebar";
import { Callout, ErrorBox } from "@/components/ui";
import { api } from "@/lib/api";
import { updateProject, useHydrated, useProgress } from "@/lib/progress";
import { useSettings } from "@/lib/settings";

export function ProjectView({ moduleId }: { moduleId: string }) {
  // The draft lives in localStorage, so mount the form only once it can be read.
  return useHydrated() ? <ProjectInner moduleId={moduleId} /> : null;
}

function ProjectInner({ moduleId }: { moduleId: string }) {
  const mod = getModule(moduleId)!;
  const project = mod.project!;
  const p = useProgress();
  const settings = useSettings();
  const saved = p.projects[moduleId];
  const [form, setForm] = useState<Record<string, string>>(() => saved?.submission ?? {});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reviews = saved?.reviews ?? [];
  const last = reviews.at(-1);
  const filledCount = project.deliverables.filter((_, i) => (form[i] ?? "").trim().length > 20).length;

  function set(i: number, v: string) {
    const next = { ...form, [i]: v };
    setForm(next);
    updateProject(moduleId, (x) => ({ ...x, submission: next }));
  }

  async function submit() {
    setLoading(true);
    setError(null);
    try {
      const submission = project.deliverables.map((d, i) => `## ${i + 1}. ${d}\n${form[i] ?? "(לא מולא)"}`).join("\n\n");
      const feedback = await api.feedback({
        kind: "project",
        moduleTitle: mod.title,
        title: project.title,
        brief: project.brief,
        deliverables: project.deliverables,
        rubric: project.rubric,
        submission,
      });
      updateProject(moduleId, (x) => ({ ...x, reviews: [...(x.reviews ?? []), { at: Date.now(), feedback }] }));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_260px]">
      <div className="min-w-0 space-y-6">
        <header>
          <div className="text-sm text-muted">
            <Link href="/" className="hover:text-text">
              הקורס
            </Link>{" "}
            /{" "}
            <Link href={`/m/${mod.id}/`} className="hover:text-text">
              מודול {mod.number}: {mod.title}
            </Link>
          </div>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{project.title}</h1>
        </header>

        <details className="lg:hidden">
          <summary className="btn w-full cursor-pointer justify-between">כל השיעורים במודול</summary>
          <div className="mt-2">
            <ModuleSidebar module={mod} projectActive />
          </div>
        </details>

        <section className="card space-y-4 p-5">
          <h2 className="text-lg font-bold">המצב</h2>
          <p className="leading-8">{project.brief}</p>
          {project.tips && (
            <Callout>
              <strong>כיוונים לחשיבה:</strong>
              <ul className="mt-1 list-disc space-y-1 ps-5">
                {project.tips.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </Callout>
          )}
        </section>

        <section className="card space-y-5 p-5">
          <h2 className="text-lg font-bold">מה מגישים</h2>
          {project.deliverables.map((d, i) => (
            <div key={i}>
              <label htmlFor={`d-${i}`} className="mb-1 block font-medium leading-7">
                {i + 1}. {d}
              </label>
              <textarea
                id={`d-${i}`}
                rows={5}
                className="w-full rounded-xl border border-border bg-surface p-3 leading-7 outline-none focus:border-accent"
                value={form[i] ?? ""}
                onChange={(e) => set(i, e.target.value)}
              />
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-2">
            <button className="btn btn-primary" onClick={submit} disabled={loading || !settings.apiKey || filledCount < project.deliverables.length}>
              {loading ? "Claude בודק את הפרויקט (עד דקה)..." : reviews.length ? "הגשה מחודשת לביקורת" : "הגשה לביקורת"}
            </button>
            <span className="text-sm text-muted">
              {filledCount < project.deliverables.length
                ? `מולאו ${filledCount} מתוך ${project.deliverables.length} סעיפים. הטיוטה נשמרת אוטומטית`
                : "הטיוטה נשמרת אוטומטית"}
            </span>
          </div>
          {!settings.apiKey && (
            <Callout>
              לביקורת מ-Claude צריך מפתח API{" "}
              <Link href="/settings" className="font-medium text-accent underline">
                בעמוד ההגדרות
              </Link>
              . בינתיים אפשר לבדוק את עצמכם מול הקריטריונים למטה.
            </Callout>
          )}
          {error && <ErrorBox message={error} />}
        </section>

        <section className="card p-5">
          <h2 className="mb-2 text-lg font-bold">לפי מה הפרויקט נבדק</h2>
          <ul className="list-disc space-y-1 ps-5 leading-7">
            {project.rubric.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </section>

        {last && <FeedbackView feedback={last.feedback} title={`ביקורת #${reviews.length}`} />}
      </div>
      <aside className="hidden lg:block">
        <div className="sticky top-20">
          <ModuleSidebar module={mod} projectActive />
        </div>
      </aside>
    </div>
  );
}
