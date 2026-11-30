"use client";

import Link from "next/link";
import { EXERCISES, PHASES, PROJECTS, QUIZ, WEEKS } from "@/content";
import { MASTERY_THRESHOLD, phaseMastery } from "@/lib/mastery";
import { useProgress } from "@/lib/progress";
import { PageHeader, ProgressBar } from "@/components/ui";

export default function LearnMap() {
  const p = useProgress();
  return (
    <div className="space-y-8">
      <PageHeader
        title="מפת הלימוד"
        subtitle="8 שלבים, מיסודות ML ועד עבודה מול לקוח. כל שלב: מבחן מקדים, לימוד, הסבר במילים שלך, מבחן שליפה, תרגילים ושכבה בפרויקט הראשי. מתקדמים כשמגיעים ל-80% שליטה."
      />
      <ol className="grid gap-4 sm:grid-cols-2">
        {PHASES.map((ph) => {
          const m = phaseMastery(ph.id, p);
          const done = m.score >= MASTERY_THRESHOLD;
          return (
            <li key={ph.id}>
              <Link href={`/learn/${ph.id}`} className="card block h-full p-5 transition hover:border-accent">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft font-bold text-accent">{ph.id}</span>
                  <h2 className="text-lg font-bold">{ph.title}</h2>
                  {done && <span className="chip ms-auto bg-good-soft text-good">✓</span>}
                </div>
                <div className="mt-1 text-sm text-muted">{ph.when}</div>
                <p className="mt-3 line-clamp-3 text-sm">{ph.why}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <span className="chip">{ph.concepts.length} מושגים</span>
                  <span className="chip">{QUIZ.filter((q) => q.p === ph.id).length} שאלות</span>
                  <span className="chip">{EXERCISES.filter((e) => e.phase === ph.id).length} תרגילים</span>
                  <span className="chip">{PROJECTS.filter((x) => x.phase === ph.id).length} פרויקטים</span>
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <ProgressBar value={m.score} tone={done ? "good" : "accent"} label={`שליטה בשלב ${ph.id}`} />
                  <span className="text-sm tabular-nums text-muted">{Math.round(m.score * 100)}%</span>
                </div>
              </Link>
            </li>
          );
        })}
      </ol>

      <section className="card p-5">
        <h2 className="text-lg font-bold">לוח זמנים מוצע: כ-17 שבועות</h2>
        <p className="mt-1 text-sm text-muted">10–15 שעות בשבוע, בערך חצי לימוד וחצי עבודה על הפרויקט. במשרה מלאה אפשר לקצר בחצי.</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead>
              <tr className="border-b border-border text-start text-muted">
                <th className="py-2 text-start font-medium">שבועות</th>
                <th className="py-2 text-start font-medium">נושא</th>
                <th className="py-2 text-start font-medium">בפרויקט</th>
              </tr>
            </thead>
            <tbody>
              {WEEKS.map((w) => (
                <tr key={w.weeks} className="border-b border-border/60 last:border-0">
                  <td className="py-2 pe-3 tabular-nums whitespace-nowrap">{w.weeks}</td>
                  <td className="py-2 pe-3 font-medium">{w.title}</td>
                  <td className="py-2 text-muted">{w.focus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
