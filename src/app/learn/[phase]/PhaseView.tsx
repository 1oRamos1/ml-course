"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { EXERCISES, PROJECTS, QUIZ, getPhase } from "@/content";
import type { Concept } from "@/content/types";
import { FeedbackView } from "@/components/FeedbackView";
import { Quiz } from "@/components/Quiz";
import { Callout, CodeBlock, ProgressBar, Rich, ErrorBox } from "@/components/ui";
import { api } from "@/lib/api";
import type { Feedback } from "@/lib/feedback-schema";
import { EXPLAIN_TARGET, MASTERY_THRESHOLD, phaseMastery } from "@/lib/mastery";
import { updatePhase, useProgress } from "@/lib/progress";

const STEPS = [
  { id: "pretest", label: "1. מבחן מקדים" },
  { id: "study", label: "2. לימוד" },
  { id: "explain", label: "3. הסבר במילים שלך" },
  { id: "quiz", label: "4. מבחן שליפה" },
  { id: "practice", label: "5. תרגול ופרויקט" },
  { id: "checks", label: "6. אני יודע/ת" },
] as const;
type Step = (typeof STEPS)[number]["id"];

export function PhaseView({ phaseId }: { phaseId: number }) {
  const phase = getPhase(phaseId)!;
  const p = useProgress();
  const router = useRouter();
  const search = useSearchParams();
  const pp = p.phases[phaseId] ?? {};
  const questions = useMemo(() => QUIZ.filter((q) => q.p === phaseId), [phaseId]);
  const hasQuiz = questions.length > 0;
  const steps = STEPS.filter((s) => hasQuiz || (s.id !== "pretest" && s.id !== "quiz"));
  const requested = search.get("step") as Step | null;
  const step: Step = requested && steps.some((s) => s.id === requested) ? requested : pp.pretestDone || !hasQuiz ? "study" : "pretest";
  const m = phaseMastery(phaseId, p);

  const go = (s: Step) => {
    router.replace(`/learn/${phaseId}?step=${s}`, { scroll: false });
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="space-y-6">
      <div>
        <Link href="/learn" className="text-sm text-muted hover:text-text">
          → מפת הלימוד
        </Link>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
          שלב {phase.id}: {phase.title}
        </h1>
        <div className="mt-1 text-sm text-muted">{phase.when}</div>
        <div className="mt-3 flex items-center gap-3">
          <ProgressBar value={m.score} tone={m.score >= MASTERY_THRESHOLD ? "good" : "accent"} label="שליטה בשלב" />
          <span className="text-sm tabular-nums text-muted whitespace-nowrap">שליטה {Math.round(m.score * 100)}%</span>
        </div>
      </div>

      <nav className="-mx-4 overflow-x-auto px-4" aria-label="שלבי הלמידה">
        <div className="flex gap-1.5">
          {steps.map((s) => (
            <button
              key={s.id}
              onClick={() => go(s.id)}
              aria-current={step === s.id ? "step" : undefined}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm ${step === s.id ? "bg-accent text-white dark:text-bg" : "bg-surface-2 text-muted hover:text-text"}`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </nav>

      {step === "pretest" && (
        <div className="space-y-4">
          <Callout>
            <strong>למה מבחן לפני שלומדים?</strong> ניסיון לענות לפני הלימוד, גם כשטועים, משפר את הזכירה של החומר שבא אחריו (pretesting effect). הציון כאן לא
            נספר בשליטה.
          </Callout>
          <Quiz
            questions={questions.slice(0, 3)}
            intro="נחשו בלי לחפש. זה בסדר לטעות."
            onFinish={() => {
              // Pin the step in the URL first; otherwise the default step flips to "study" and hides the result.
              router.replace(`/learn/${phaseId}?step=pretest`, { scroll: false });
              updatePhase(phaseId, (x) => ({ ...x, pretestDone: true }));
            }}
          />
          {pp.pretestDone && (
            <div className="flex justify-end">
              <button className="btn btn-primary" onClick={() => go("study")}>
                ללימוד ←
              </button>
            </div>
          )}
        </div>
      )}

      {step === "study" && <Study phaseId={phaseId} onNext={() => go("explain")} />}
      {step === "explain" && <Explain phaseId={phaseId} onNext={() => go(hasQuiz ? "quiz" : "practice")} />}

      {step === "quiz" && (
        <div className="space-y-4">
          <Callout>
            כל השאלות של השלב, בסדר אקראי. צריך 80% כדי לסמן את השלב כנשלט. הציון הגבוה ביותר נשמר:{" "}
            <strong className="tabular-nums">{pp.quizBest !== undefined ? `${Math.round(pp.quizBest * 100)}%` : "עוד לא"}</strong>
          </Callout>
          <Quiz
            questions={questions}
            onFinish={(score) => updatePhase(phaseId, (x) => ({ ...x, quizBest: Math.max(x.quizBest ?? 0, score), quizAttempts: (x.quizAttempts ?? 0) + 1 }))}
          />
        </div>
      )}

      {step === "practice" && <Practice phaseId={phaseId} />}

      {step === "checks" && (
        <div className="space-y-4">
          <Callout>סמנו רק מה שתוכלו להדגים עכשיו בלי להציץ, בקוד או בהסבר בקול. הערכה עצמית כנה היא חלק מהלמידה.</Callout>
          <ul className="card divide-y divide-border">
            {phase.checks.map((c, i) => (
              <li key={i}>
                <label className="flex cursor-pointer items-start gap-3 px-4 py-3">
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4 accent-[var(--accent)]"
                    checked={!!pp.checks?.[i]}
                    onChange={(e) => updatePhase(phaseId, (x) => ({ ...x, checks: { ...x.checks, [i]: e.target.checked } }))}
                  />
                  <span>{c}</span>
                </label>
              </li>
            ))}
          </ul>
          <MasteryBreakdown phaseId={phaseId} />
        </div>
      )}
    </div>
  );
}

function Study({ phaseId, onNext }: { phaseId: number; onNext: () => void }) {
  const phase = getPhase(phaseId)!;
  return (
    <div className="space-y-6">
      <section className="card p-5">
        <h2 className="mb-2 text-lg font-bold">למה זה חשוב</h2>
        <p>{phase.why}</p>
      </section>

      {phase.flow && (
        <section className="card p-5">
          <h2 className="mb-3 text-lg font-bold">הזרימה</h2>
          <div className="space-y-3">
            {phase.flow.map((row, r) => (
              <ol key={r} className="flex flex-wrap items-center gap-2 text-sm">
                {row.map((s, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="rounded-lg bg-accent-soft px-2.5 py-1">{s}</span>
                    {i < row.length - 1 && <span className="text-muted">←</span>}
                  </li>
                ))}
              </ol>
            ))}
          </div>
        </section>
      )}

      {phase.deepDives?.map((d, i) => (
        <section key={i} className="card space-y-3 p-5">
          <h2 className="text-lg font-bold">{d.title}</h2>
          <div className="prose-he">
            {d.body.map((para, j) => (
              <p key={j}>
                <Rich text={para} />
              </p>
            ))}
          </div>
          {d.example && (
            <div>
              <div className="mb-1 text-sm text-muted">דוגמה מלאה (אפשר להריץ אותה בתרגילים)</div>
              <CodeBlock code={d.example} />
            </div>
          )}
          {d.selfCheck && <SelfCheck question={d.selfCheck} />}
        </section>
      ))}

      <section className="card p-5">
        <h2 className="mb-3 text-lg font-bold">מושגים</h2>
        <dl className="grid gap-3 sm:grid-cols-2">
          {phase.concepts.map(([term, def]) => (
            <div key={term} className="rounded-xl bg-surface-2 p-3">
              <dt className="font-bold" dir="auto">
                {term}
              </dt>
              <dd className="mt-1 text-sm">{def}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="card p-5">
        <h2 className="mb-3 text-lg font-bold">מה צריך לדעת לעשות</h2>
        <ul className="list-disc space-y-2 ps-5">
          {phase.bullets.map((b, i) => (
            <li key={i}>
              <Rich text={b} />
            </li>
          ))}
        </ul>
      </section>

      <div className="flex justify-end">
        <button className="btn btn-primary" onClick={onNext}>
          עכשיו להסביר במילים שלי ←
        </button>
      </div>
    </div>
  );
}

/** Self-explanation prompt: think first, then reveal nothing but a nudge to check against the text. */
function SelfCheck({ question }: { question: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl border border-dashed border-border p-3 text-sm">
      <div className="font-medium">עצרו ושאלו את עצמכם: {question}</div>
      {!open ? (
        <button className="mt-2 text-accent" onClick={() => setOpen(true)}>
          עניתי לעצמי בראש
        </button>
      ) : (
        <p className="mt-2 text-muted">טוב. בדקו את התשובה שלכם מול הטקסט למעלה. אם לא הייתם בטוחים, זה מושג טוב להסביר ל-Claude בשלב הבא.</p>
      )}
    </div>
  );
}

function Explain({ phaseId, onNext }: { phaseId: number; onNext: () => void }) {
  const phase = getPhase(phaseId)!;
  const p = useProgress();
  const explained = p.phases[phaseId]?.explained ?? {};
  const [term, setTerm] = useState<Concept | null>(null);
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const doneCount = Object.keys(explained).length;

  async function submit() {
    if (!term || !answer.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const fb = await api.feedback({
        kind: "explain",
        phaseTitle: phase.title,
        term: term[0],
        referenceDefinition: term[1],
        answer,
      });
      setFeedback(fb);
      updatePhase(phaseId, (x) => ({ ...x, explained: { ...x.explained, [term[0]]: Math.max(x.explained?.[term[0]] ?? 0, fb.score) } }));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <Callout>
        <strong>טכניקת פיינמן:</strong> בחרו מושג והסבירו אותו בכתב, בלי להציץ, כאילו אתם מסבירים לעמית חכם שלא מכיר את התחום. כולל דוגמה ולמה זה חשוב בפרויקט.
        Claude יבדוק דיוק, שלמות ודוגמה, ויגיד מה חסר. היעד: {EXPLAIN_TARGET} מושגים לשלב ({Math.min(doneCount, EXPLAIN_TARGET)}/{EXPLAIN_TARGET}).
      </Callout>

      <div className="flex flex-wrap gap-2">
        {phase.concepts.map((c) => {
          const s = explained[c[0]];
          const active = term?.[0] === c[0];
          return (
            <button
              key={c[0]}
              onClick={() => {
                setTerm(c);
                setAnswer("");
                setFeedback(null);
                setError(null);
              }}
              className={`rounded-full border px-3 py-1.5 text-sm ${active ? "border-accent bg-accent-soft" : "border-border hover:border-accent"}`}
              dir="auto"
            >
              {c[0]}
              {s !== undefined && <span className={`ms-1.5 tabular-nums ${s >= 85 ? "text-good" : "text-warn"}`}>{s}</span>}
            </button>
          );
        })}
      </div>

      {term && (
        <div className="card space-y-3 p-5">
          <label className="block font-medium" htmlFor="explain">
            הסבירו: <span dir="auto">{term[0]}</span>
          </label>
          <textarea
            id="explain"
            rows={7}
            className="w-full rounded-xl border border-border bg-surface p-3 outline-none focus:border-accent"
            placeholder="מה זה, איך זה עובד, דוגמה, ולמה זה חשוב מול לקוח..."
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
          />
          <div className="flex flex-wrap items-center gap-2">
            <button className="btn btn-primary" onClick={submit} disabled={loading || answer.trim().length < 20}>
              {loading ? "Claude בודק..." : "לקבל משוב"}
            </button>
            <span className="text-sm text-muted">{answer.trim().length < 20 ? "כתבו לפחות משפט או שניים" : ""}</span>
          </div>
          {error && <ErrorBox message={error} />}
        </div>
      )}

      {feedback && <FeedbackView feedback={feedback} />}

      {doneCount >= EXPLAIN_TARGET && (
        <div className="flex justify-end">
          <button className="btn btn-primary" onClick={onNext}>
            הלאה ←
          </button>
        </div>
      )}
    </div>
  );
}

function Practice({ phaseId }: { phaseId: number }) {
  const p = useProgress();
  const exs = EXERCISES.filter((e) => e.phase === phaseId);
  const projects = PROJECTS.filter((x) => x.phase === phaseId);
  return (
    <div className="space-y-6">
      <section>
        <h2 className="mb-3 text-lg font-bold">תרגילים</h2>
        {exs.length === 0 && <p className="text-muted">אין תרגילי קוד לשלב הזה. העבודה כאן היא בפרויקט ובראיונות.</p>}
        <ul className="grid gap-3 sm:grid-cols-2">
          {exs.map((e) => {
            const ep = p.exercises[e.id];
            const done = ep?.passed || (ep?.review?.score ?? 0) >= 70;
            return (
              <li key={e.id}>
                <Link href={`/practice/${e.id}`} className="card block h-full p-4 hover:border-accent">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{e.title}</span>
                    {done && <span className="chip ms-auto bg-good-soft text-good">✓</span>}
                  </div>
                  <div className="mt-2 flex gap-1.5">
                    <span className="chip">{e.mode === "run" ? "בדיקות אוטומטיות" : "code review"}</span>
                    <span className="chip">{"●".repeat(e.difficulty)}</span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
      <section>
        <h2 className="mb-3 text-lg font-bold">פרויקטים</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {projects.map((x) => {
            const last = p.projects[x.id]?.reviews?.at(-1);
            return (
              <li key={x.id}>
                <Link href={`/projects/${x.id}`} className="card block h-full p-4 hover:border-accent">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{x.title}</span>
                    {last && <span className="chip ms-auto tabular-nums">{last.feedback.score}</span>}
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-muted">{x.description}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

function MasteryBreakdown({ phaseId }: { phaseId: number }) {
  const m = phaseMastery(phaseId, useProgress());
  const rows: [string, number][] = [
    ["מבחן שליפה", m.quiz],
    ["הסבר במילים שלך", m.explain],
    ["תרגילים", m.exercises],
    ["רשימת אני יודע/ת", m.checks],
    ["כרטיסיות שנלמדו", m.cards],
  ];
  return (
    <section className="card p-5">
      <h2 className="mb-3 font-bold">ממה מורכבת השליטה בשלב</h2>
      <ul className="space-y-2 text-sm">
        {rows.map(([label, v]) => (
          <li key={label} className="flex items-center gap-3">
            <span className="w-36 shrink-0">{label}</span>
            <ProgressBar value={v} label={label} />
            <span className="w-10 text-end tabular-nums text-muted">{Math.round(v * 100)}%</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
