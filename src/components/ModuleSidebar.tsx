"use client";

import Link from "next/link";
import type { Module } from "@/content/types";
import { lessonStatus, projectDone } from "@/lib/completion";
import { useProgress } from "@/lib/progress";

export function ModuleSidebar({ module, activeLesson, projectActive }: { module: Module; activeLesson?: string; projectActive?: boolean }) {
  const p = useProgress();
  return (
    <nav aria-label={`שיעורים במודול ${module.number}`} className="card p-3">
      <Link href={`/m/${module.id}/`} className="block rounded-lg px-2 py-1.5 text-sm text-muted hover:text-text">
        מודול {module.number}
        <div className="font-bold text-text">{module.title}</div>
      </Link>
      <ol className="mt-2 space-y-0.5">
        {module.lessons.map((l, i) => {
          const s = lessonStatus(module, l, p);
          const active = l.id === activeLesson;
          return (
            <li key={l.id}>
              <Link
                href={`/m/${module.id}/${l.id}/`}
                aria-current={active ? "page" : undefined}
                className={`flex items-start gap-2 rounded-lg px-2 py-2 text-sm ${active ? "bg-accent-soft font-medium text-accent" : "hover:bg-surface-2"}`}
              >
                <StatusDot done={s.complete} started={s.fraction > 0} label={String(i + 1)} />
                <span className="leading-6">{l.title}</span>
              </Link>
            </li>
          );
        })}
        {module.project && (
          <li>
            <Link
              href={`/m/${module.id}/project/`}
              aria-current={projectActive ? "page" : undefined}
              className={`flex items-start gap-2 rounded-lg px-2 py-2 text-sm ${projectActive ? "bg-accent-soft font-medium text-accent" : "hover:bg-surface-2"}`}
            >
              <StatusDot done={projectDone(module, p)} started={!!p.projects[module.id]} label="★" />
              <span className="leading-6">פרויקט סיום</span>
            </Link>
          </li>
        )}
      </ol>
    </nav>
  );
}

function StatusDot({ done, started, label }: { done: boolean; started: boolean; label: string }) {
  const cls = done ? "bg-good text-white dark:text-bg" : started ? "border-2 border-accent text-accent" : "border border-border text-muted";
  return (
    <span
      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[0.7rem] font-bold ${cls}`}
      aria-label={done ? "הושלם" : started ? "בתהליך" : "לא התחיל"}
    >
      {done ? "✓" : label}
    </span>
  );
}
