"use client";

import Link from "next/link";
import { LESSON_ORDER, MODULES, getLesson } from "@/content/course";
import { ProgressBar } from "@/components/ui";
import { lessonStatus, moduleFraction } from "@/lib/completion";
import { useHydrated, useProgress } from "@/lib/progress";

const HOW = [
  { n: "1", title: "הסבר", text: "כל שיעור מתחיל בהסבר מסודר: מה זה, איך זה עובד, דוגמאות, וקוד שמוסבר שורה אחרי שורה." },
  { n: "2", title: "שאלות חזרה", text: "שאלות על מה שלמדתם, עם הסבר מיד אחרי כל תשובה: למה זה נכון, ולמה האפשרויות האחרות לא." },
  { n: "3", title: "תרגול מעשי", text: "לקרוא קוד, לבדוק עבודה ש-AI הפיק ולתכנן פתרונות. כמו בעבודה עצמה." },
  { n: "★", title: "פרויקט סיום", text: "בסוף כל מודול: משימה קטנה מהעולם האמיתי, עם ביקורת מפורטת." },
];

export default function Home() {
  const p = useProgress();
  const hydrated = useHydrated();

  // Continue where the learner stopped: the last visited lesson if unfinished, else the first unfinished one.
  const resume = (() => {
    if (!hydrated) return null;
    const last = p.last && getLesson(p.last.moduleId, p.last.lessonId);
    if (last && !lessonStatus(last.module, last.lesson, p).complete) return last;
    for (const x of LESSON_ORDER) {
      const l = getLesson(x.moduleId, x.lessonId)!;
      if (!lessonStatus(l.module, l.lesson, p).complete) return l;
    }
    return null;
  })();
  const started = hydrated && Object.keys(p.lessons).length > 0;

  return (
    <div className="space-y-10">
      <section className="space-y-4 pt-2">
        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">
          מסלול <span className="text-accent">AI Solutions Engineer</span>
        </h1>
        <p className="max-w-2xl text-lg leading-8 text-muted">
          מהיסודות של איך AI עובד, ועד תכנון פתרונות ללקוחות ובקרה על עבודה שסוכני AI עושים. הדגש הוא על הבנה, קריאת קוד ושיקול דעת, ולא על כתיבת קוד מאפס: את
          זה ה-AI עושה, ואתם צריכים לדעת לכוון ולבדוק אותו.
        </p>
        {resume && (
          <Link href={`/m/${resume.module.id}/${resume.lesson.id}/`} className="card flex max-w-2xl items-center gap-4 p-4 transition hover:border-accent">
            <div className="flex-1">
              <div className="text-sm text-muted">{started ? "להמשיך מאיפה שעצרתם" : "להתחיל מכאן"}</div>
              <div className="font-bold">
                מודול {resume.module.number}, שיעור {resume.index + 1}: {resume.lesson.title}
              </div>
            </div>
            <span className="btn btn-primary">{started ? "המשך" : "התחלה"} ←</span>
          </Link>
        )}
      </section>

      <section aria-labelledby="how">
        <h2 id="how" className="mb-3 text-lg font-bold">
          איך כל שיעור בנוי
        </h2>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {HOW.map((h) => (
            <li key={h.title} className="card p-4">
              <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft font-bold text-accent">{h.n}</div>
              <div className="font-bold">{h.title}</div>
              <p className="mt-1 text-sm leading-6 text-muted">{h.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="modules">
        <h2 id="modules" className="mb-3 text-lg font-bold">
          המודולים
        </h2>
        <ol className="space-y-3">
          {MODULES.map((m) => {
            const ready = m.lessons.length > 0;
            const frac = moduleFraction(m, p);
            const titles = ready ? m.lessons.map((l) => l.title) : (m.upcoming ?? []);
            return (
              <li key={m.id}>
                <Link href={`/m/${m.id}/`} className={`card block p-5 transition hover:border-accent ${ready ? "" : "opacity-75"}`}>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-lg font-bold text-accent">{m.number}</span>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold">{m.title}</div>
                      <div className="text-sm leading-6 text-muted">{m.description}</div>
                    </div>
                    {!ready && <span className="chip">בכתיבה</span>}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {titles.map((t) => (
                      <span key={t} className="chip">
                        {t}
                      </span>
                    ))}
                  </div>
                  {ready && hydrated && frac > 0 && (
                    <div className="mt-3 flex items-center gap-3">
                      <ProgressBar value={frac} tone={frac === 1 ? "good" : "accent"} label={`התקדמות במודול ${m.number}`} />
                      <span className="text-sm tabular-nums text-muted">{Math.round(frac * 100)}%</span>
                    </div>
                  )}
                </Link>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
