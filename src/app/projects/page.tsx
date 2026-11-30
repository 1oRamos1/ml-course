"use client";

import Link from "next/link";
import { PROJECTS } from "@/content";
import type { Project } from "@/content/types";
import { useProgress } from "@/lib/progress";
import { PageHeader } from "@/components/ui";

const GROUPS: { kind: Project["kind"]; title: string; desc: string }[] = [
  { kind: "ml", title: "פרויקט פתיחה", desc: "קו בסיס שכל פתרון LLM צריך לנצח." },
  {
    kind: "layer",
    title: "הפרויקט הראשי: עוזר שירות וידע לארגון",
    desc: "מערכת אחת שגדלה בשכבות. בכל שלב מוסיפים שכבה בלי לשבור מה שעובד. זה הסיפור שתספרו בראיון. עדיף לקוח אמיתי (עמותה, עסק קטן).",
  },
  { kind: "takehome", title: "תרגילי בית בסגנון ראיון", desc: "במגבלת זמן, בריפו נפרד. החל משבוע 5, אחד כל 2–3 שבועות." },
];

export default function ProjectsPage() {
  const p = useProgress();
  return (
    <div className="space-y-8">
      <PageHeader
        title="פרויקטים"
        subtitle="כאן הלמידה הופכת לתיק עבודות. מגישים תיאור, קוד ותוצאות, ומקבלים ביקורת מובנית לפי רשימת הדרישות והגדרת 'סיימתם'. אפשר להגיש שוב אחרי תיקונים."
      />
      {GROUPS.map((g) => (
        <section key={g.kind}>
          <h2 className="text-lg font-bold">{g.title}</h2>
          <p className="mb-3 text-sm text-muted">{g.desc}</p>
          <ul className="grid gap-3 sm:grid-cols-2">
            {PROJECTS.filter((x) => x.kind === g.kind).map((x) => {
              const reviews = p.projects[x.id]?.reviews ?? [];
              const last = reviews.at(-1)?.feedback;
              return (
                <li key={x.id}>
                  <Link href={`/projects/${x.id}`} className="card block h-full p-4 transition hover:border-accent">
                    <div className="flex items-start gap-2">
                      <span className="font-medium">{x.title}</span>
                      {last && (
                        <span className={`chip ms-auto shrink-0 tabular-nums ${last.verdict === "mastered" ? "bg-good-soft text-good" : ""}`}>
                          {last.score}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm text-muted">{x.description}</p>
                    {x.timebox && <div className="mt-2 text-xs text-muted">{x.timebox}</div>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
