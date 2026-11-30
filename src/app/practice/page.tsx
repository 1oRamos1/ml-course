"use client";

import Link from "next/link";
import { EXERCISES, PHASES } from "@/content";
import { useProgress } from "@/lib/progress";
import { PageHeader } from "@/components/ui";

export default function PracticeList() {
  const p = useProgress();
  return (
    <div className="space-y-8">
      <PageHeader
        title="תרגילים"
        subtitle="שני סוגים: תרגילים שרצים בדפדפן עם בדיקות אוטומטיות (Python אמיתי, כולל numpy, pandas ו-scikit-learn), ותרגילי API שבהם Claude עושה לכם code review. נסו לבד 20–30 דקות לפני רמז."
      />
      {PHASES.map((ph) => {
        const exs = EXERCISES.filter((e) => e.phase === ph.id);
        if (!exs.length) return null;
        return (
          <section key={ph.id}>
            <h2 className="mb-3 text-lg font-bold">
              שלב {ph.id}: {ph.title}
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {exs.map((e) => {
                const ep = p.exercises[e.id];
                const done = ep?.passed || (ep?.review?.score ?? 0) >= 70;
                return (
                  <li key={e.id}>
                    <Link href={`/practice/${e.id}`} className="card block h-full p-4 transition hover:border-accent">
                      <div className="flex items-start gap-2">
                        <span className="font-medium">{e.title}</span>
                        {done && <span className="chip ms-auto shrink-0 bg-good-soft text-good">✓ הושלם</span>}
                      </div>
                      <p className="mt-1 line-clamp-2 text-sm text-muted">{e.task.replace(/`/g, "")}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        <span className="chip">{e.mode === "run" ? "▶ רץ בדפדפן" : "code review של Claude"}</span>
                        <span className="chip" aria-label={`קושי ${e.difficulty} מתוך 3`}>
                          {"●".repeat(e.difficulty)}
                          {"○".repeat(3 - e.difficulty)}
                        </span>
                        {ep?.review && <span className="chip tabular-nums">משוב: {ep.review.score}</span>}
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
