"use client";

import Link from "next/link";
import { getModule } from "@/content/course";
import { ProgressBar } from "@/components/ui";
import { lessonStatus, moduleFraction, projectDone } from "@/lib/completion";
import { useProgress } from "@/lib/progress";

export function ModuleView({ moduleId }: { moduleId: string }) {
  const mod = getModule(moduleId)!;
  const p = useProgress();
  const ready = mod.lessons.length > 0;

  return (
    <div className="space-y-6">
      <header>
        <Link href="/" className="text-sm text-muted hover:text-text">
          → כל המודולים
        </Link>
        <div className="mt-2 text-sm font-medium text-accent">מודול {mod.number}</div>
        <h1 className="text-2xl font-bold sm:text-3xl">{mod.title}</h1>
        <p className="mt-2 max-w-2xl leading-7 text-muted">{mod.description}</p>
        {ready && (
          <div className="mt-4 flex max-w-md items-center gap-3">
            <ProgressBar value={moduleFraction(mod, p)} label="התקדמות במודול" />
            <span className="text-sm tabular-nums text-muted">{Math.round(moduleFraction(mod, p) * 100)}%</span>
          </div>
        )}
      </header>

      {ready && (
        <Link href={`/practice/?module=${mod.id}`} className="card flex items-center gap-3 border-accent/40 p-4 transition hover:border-accent">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-lg text-accent" aria-hidden>
            ?
          </span>
          <div className="flex-1">
            <div className="font-bold">תרגול מסכם למודול</div>
            <div className="text-sm text-muted">{mod.lessons.reduce((n, l) => n + l.quiz.length, 0)} שאלות מכל השיעורים, בסבבים מעורבבים</div>
          </div>
          <span className="text-accent" aria-hidden>
            ←
          </span>
        </Link>
      )}

      {ready ? (
        <ol className="space-y-3">
          {mod.lessons.map((l, i) => {
            const s = lessonStatus(mod, l, p);
            return (
              <li key={l.id}>
                <Link href={`/m/${mod.id}/${l.id}/`} className="card flex items-center gap-4 p-4 transition hover:border-accent">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold ${s.complete ? "bg-good text-white dark:text-bg" : "bg-accent-soft text-accent"}`}
                  >
                    {s.complete ? "✓" : i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold">{l.title}</div>
                    <div className="text-sm text-muted">{l.goal}</div>
                    <div className="mt-1 flex flex-wrap gap-1.5 text-xs text-muted">
                      <span className="chip">כ-{l.minutes} דק׳</span>
                      <span className="chip">{l.quiz.length} שאלות חזרה</span>
                      <span className="chip">{l.practice.length} תרגילים</span>
                    </div>
                  </div>
                  <span className="text-accent" aria-hidden>
                    ←
                  </span>
                </Link>
              </li>
            );
          })}
          {mod.project && (
            <li>
              <Link href={`/m/${mod.id}/project/`} className="card flex items-center gap-4 border-dashed p-4 transition hover:border-accent">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold ${projectDone(mod, p) ? "bg-good text-white dark:text-bg" : "bg-warn-soft text-warn"}`}
                >
                  {projectDone(mod, p) ? "✓" : "★"}
                </span>
                <div className="flex-1">
                  <div className="font-bold">{mod.project.title}</div>
                  <div className="text-sm text-muted">פרויקט קטן שמסכם את המודול, עם משוב</div>
                </div>
                <span className="text-accent" aria-hidden>
                  ←
                </span>
              </Link>
            </li>
          )}
        </ol>
      ) : (
        <section className="card p-5">
          <div className="chip mb-3">בכתיבה</div>
          <p className="mb-3 text-muted">המודול הזה ייכתב באותו מבנה. השיעורים המתוכננים:</p>
          <ol className="list-decimal space-y-1 ps-5">
            {mod.upcoming?.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
