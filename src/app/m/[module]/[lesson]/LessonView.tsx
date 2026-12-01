"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { LESSON_ORDER, getLesson, lessonKey } from "@/content/course";
import { LessonContent } from "@/components/LessonContent";
import { ModuleSidebar } from "@/components/ModuleSidebar";
import { PracticeCard } from "@/components/PracticeCard";
import { ReviewQuiz } from "@/components/ReviewQuiz";
import { ProgressBar } from "@/components/ui";
import { lessonStatus } from "@/lib/completion";
import { updateLesson, updatePractice, updateProgress, useProgress } from "@/lib/progress";

const STEPS = [
  { id: "learn", label: "הסבר" },
  { id: "review", label: "שאלות חזרה" },
  { id: "practice", label: "תרגול" },
] as const;
type Step = (typeof STEPS)[number]["id"];

export function LessonView({ moduleId, lessonId }: { moduleId: string; lessonId: string }) {
  const { module, lesson, index } = getLesson(moduleId, lessonId)!;
  const key = lessonKey(moduleId, lessonId);
  const p = useProgress();
  const lp = p.lessons[key] ?? {};
  const status = lessonStatus(module, lesson, p);
  const router = useRouter();
  const search = useSearchParams();
  const requested = search.get("step") as Step | null;
  const step: Step = requested && STEPS.some((s) => s.id === requested) ? requested : "learn";

  useEffect(() => {
    updateProgress((x) => (x.last?.moduleId === moduleId && x.last?.lessonId === lessonId ? x : { ...x, last: { moduleId, lessonId } }));
  }, [moduleId, lessonId]);

  const go = (s: Step) => {
    router.push(`/m/${moduleId}/${lessonId}/?step=${s}`, { scroll: false });
    window.scrollTo({ top: 0 });
  };

  const pos = LESSON_ORDER.findIndex((x) => x.moduleId === moduleId && x.lessonId === lessonId);
  const next = LESSON_ORDER[pos + 1];
  const isLastInModule = index === module.lessons.length - 1;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_260px]">
      <div className="min-w-0 space-y-6">
        <header>
          <div className="text-sm text-muted">
            <Link href="/" className="hover:text-text">
              הקורס
            </Link>{" "}
            /{" "}
            <Link href={`/m/${module.id}/`} className="hover:text-text">
              מודול {module.number}: {module.title}
            </Link>
          </div>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
            שיעור {index + 1}: {lesson.title}
          </h1>
          <p className="mt-2 text-muted">
            <span className="font-medium text-text">בסוף השיעור תדעו:</span> {lesson.goal} · כ-{lesson.minutes} דקות
          </p>
          <div className="mt-3 flex items-center gap-3">
            <ProgressBar value={status.fraction} tone={status.complete ? "good" : "accent"} label="התקדמות בשיעור" />
            <span className="whitespace-nowrap text-sm tabular-nums text-muted">{status.complete ? "הושלם ✓" : `${Math.round(status.fraction * 100)}%`}</span>
          </div>
        </header>

        <details className="lg:hidden">
          <summary className="btn w-full cursor-pointer justify-between">כל השיעורים במודול</summary>
          <div className="mt-2">
            <ModuleSidebar module={module} activeLesson={lesson.id} />
          </div>
        </details>

        <nav aria-label="שלבי השיעור">
          <ol className="grid grid-cols-3 gap-1 rounded-xl bg-surface-2 p-1">
            {STEPS.map((s, i) => {
              const done =
                s.id === "learn" ? status.read : s.id === "review" ? status.quizAnswered === status.quizTotal : status.practiceDone === status.practiceTotal;
              return (
                <li key={s.id}>
                  <button
                    onClick={() => go(s.id)}
                    aria-current={step === s.id ? "step" : undefined}
                    className={`w-full rounded-lg px-2 py-2 text-sm ${step === s.id ? "bg-surface font-bold shadow-sm" : "text-muted hover:text-text"}`}
                  >
                    {i + 1}. {s.label} {done && <span className="text-good">✓</span>}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        {step === "learn" && (
          <article className="space-y-6">
            <div className="card p-5 sm:p-7">
              <LessonContent blocks={lesson.blocks} />
            </div>
            <section className="card border-accent/40 p-5">
              <h2 className="mb-2 text-lg font-bold">לסיכום</h2>
              <ul className="space-y-1.5">
                {lesson.takeaways.map((t, i) => (
                  <li key={i} className="flex gap-2 leading-7">
                    <span className="text-accent">✓</span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </section>
            <div className="flex justify-end">
              <button
                className="btn btn-primary"
                onClick={() => {
                  updateLesson(key, (l) => ({ ...l, read: true }));
                  go("review");
                }}
              >
                קראתי, לשאלות החזרה ←
              </button>
            </div>
          </article>
        )}

        {step === "review" && (
          <div className="space-y-5">
            <p className="text-muted">ענו בלי לחזור להסבר. אחרי כל תשובה תראו אם צדקתם ולמה.</p>
            <ReviewQuiz
              questions={lesson.quiz}
              answers={lp.quiz ?? {}}
              onAnswer={(i, c) =>
                updateProgress((x) => ({
                  ...x,
                  lessons: { ...x.lessons, [key]: { ...x.lessons[key], quiz: { ...x.lessons[key]?.quiz, [i]: c } } },
                  bank: { ...x.bank, [`${key}/${i}`]: c === lesson.quiz[i].answer },
                }))
              }
              onReset={() => updateLesson(key, (l) => ({ ...l, quiz: {} }))}
            />
            {status.quizAnswered === status.quizTotal && (
              <div className="flex justify-end">
                <button className="btn btn-primary" onClick={() => go("practice")}>
                  לתרגול ←
                </button>
              </div>
            )}
          </div>
        )}

        {step === "practice" && (
          <div className="space-y-5">
            <p className="text-muted">
              תרגילים מהעבודה האמיתית: לקרוא קוד, לבדוק מה AI הפיק, ולתכנן. בתרגילים הכתובים, כתבו את התשובה שלכם לפני שאתם מסתכלים בתשובה לדוגמה.
            </p>
            {lesson.practice.map((x, i) => (
              <PracticeCard
                key={x.id}
                practice={x}
                index={i}
                lessonTitle={lesson.title}
                state={lp.practice?.[x.id] ?? {}}
                onChange={(fn) => updatePractice(key, x.id, fn)}
              />
            ))}
            <div className="card flex flex-wrap items-center gap-3 p-5">
              <div className="flex-1">
                {status.complete ? (
                  <span className="font-bold text-good">השיעור הושלם ✓</span>
                ) : (
                  <span className="text-muted">כדי להשלים את השיעור: לקרוא את ההסבר, לענות על כל שאלות החזרה ולנסות את כל התרגילים.</span>
                )}
              </div>
              {isLastInModule && module.project ? (
                <Link href={`/m/${module.id}/project/`} className="btn btn-primary">
                  לפרויקט סיום המודול ←
                </Link>
              ) : next ? (
                <Link href={`/m/${next.moduleId}/${next.lessonId}/`} className="btn btn-primary">
                  לשיעור הבא: {next.title} ←
                </Link>
              ) : null}
            </div>
          </div>
        )}
      </div>

      <aside className="hidden lg:block">
        <div className="sticky top-20">
          <ModuleSidebar module={module} activeLesson={lesson.id} />
        </div>
      </aside>
    </div>
  );
}
