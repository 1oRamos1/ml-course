"use client";

import Link from "next/link";
import { PHASES } from "@/content";
import { MASTERY_THRESHOLD, dueCards, nextAction, overallMastery, phaseMastery } from "@/lib/mastery";
import { streak, useHydrated, useNow, useProgress } from "@/lib/progress";
import { ProgressBar } from "@/components/ui";

export default function Home() {
  const p = useProgress();
  const hydrated = useHydrated();
  const now = useNow();
  const due = hydrated ? dueCards(p, now).length : 0;
  const next = nextAction(p);
  const overall = overallMastery(p);
  const days = hydrated ? streak(p.activity) : 0;
  const interviews = p.interviews.length;

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-2xl font-bold sm:text-3xl">מה עושים היום</h1>
        <p className="mt-1 text-muted">סשן מומלץ: 10 דקות חזרה מרווחת, ואז 40–60 דקות על הצעד הבא. עדיף כל יום מעט מאשר פעם בשבוע הרבה.</p>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link href={next.href} className="card group block p-5 transition hover:border-accent">
          <div className="text-sm text-muted">הצעד הבא</div>
          <div className="mt-1 text-xl font-bold group-hover:text-accent">{next.label}</div>
          <div className="mt-1 text-sm text-muted">{next.detail}</div>
          <div className="mt-4 inline-flex text-sm font-medium text-accent">להתחיל ←</div>
        </Link>
        <Link href="/review" className="card group block p-5 transition hover:border-accent">
          <div className="text-sm text-muted">חזרה מרווחת</div>
          <div className="mt-1 text-xl font-bold group-hover:text-accent">{due > 0 ? `${due} כרטיסיות לחזרה` : "אין כרטיסיות לחזרה"}</div>
          <div className="mt-1 text-sm text-muted">
            {due > 0 ? "כ-" + Math.max(1, Math.round(due * 0.25)) + " דקות. הכי יעיל לעשות לפני חומר חדש" : "חזרו מחר. הזיכרון צריך את ההפסקה"}
          </div>
          <div className="mt-4 inline-flex text-sm font-medium text-accent">{due > 0 ? "לחזרה ←" : "לכל הכרטיסיות ←"}</div>
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Stat label="שליטה כוללת" value={`${Math.round(overall * 100)}%`} />
        <Stat label="רצף ימים" value={String(days)} />
        <Stat label="ראיונות שתורגלו" value={String(interviews)} />
      </div>

      <section className="card p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">שליטה לפי שלב</h2>
          <Link href="/learn" className="text-sm text-accent">
            מפת הלימוד ←
          </Link>
        </div>
        <ul className="space-y-3">
          {PHASES.map((ph) => {
            const m = phaseMastery(ph.id, p);
            const done = m.score >= MASTERY_THRESHOLD;
            return (
              <li key={ph.id}>
                <Link href={`/learn/${ph.id}`} className="block rounded-lg px-1 py-1 hover:bg-surface-2">
                  <div className="mb-1 flex items-center gap-2 text-sm">
                    <span className="font-medium">
                      {ph.id}. {ph.title}
                    </span>
                    {done && <span className="chip bg-good-soft text-good">✓ בשליטה</span>}
                    <span className="ms-auto tabular-nums text-muted">{Math.round(m.score * 100)}%</span>
                  </div>
                  <ProgressBar value={m.score} tone={done ? "good" : "accent"} label={ph.title} />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-3 text-center sm:p-4">
      <div className="text-2xl font-bold tabular-nums">{value}</div>
      <div className="text-xs text-muted sm:text-sm">{label}</div>
    </div>
  );
}
