"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { EXERCISES, phaseLabel } from "@/content";
import { CodeEditor } from "@/components/CodeEditor";
import { FeedbackView } from "@/components/FeedbackView";
import { Callout, CodeBlock, Rich, ErrorBox } from "@/components/ui";
import { api } from "@/lib/api";
import { updateExercise, useHydrated, useProgress } from "@/lib/progress";
import { type RunResult, formatTestReport, runPython } from "@/lib/python-runner";

const REVIEW_STARTER = `# כתבו כאן את הפתרון שלכם (Python).
# אין הרצה בדפדפן לתרגיל הזה כי הוא קורא ל-API חיצוני.
# הריצו אותו אצלכם, הדביקו את הקוד והפלט, ובקשו code review.
`;

export function ExerciseView({ id }: { id: string }) {
  // Saved code lives in localStorage, so mount the editor only once it can be read.
  return useHydrated() ? <ExerciseInner id={id} /> : null;
}

function ExerciseInner({ id }: { id: string }) {
  const ex = EXERCISES.find((e) => e.id === id)!;
  const p = useProgress();
  const saved = p.exercises[id];
  const [code, setCode] = useState<string>(() => saved?.code ?? ex.starter ?? REVIEW_STARTER);
  const [status, setStatus] = useState<string | null>(null);
  const [result, setResult] = useState<RunResult | null>(null);
  const [runError, setRunError] = useState<string | null>(null);
  const [hints, setHints] = useState<string[]>([]);
  const [hintLoading, setHintLoading] = useState(false);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function onChange(v: string) {
    setCode(v);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => updateExercise(id, (e) => ({ ...e, code: v }), false), 600);
  }

  const passedAll = !!result && !result.error && result.tests.length > 0 && result.tests.every((t) => t.passed);

  async function run() {
    if (ex.mode !== "run") return;
    setRunError(null);
    setStatus("מריץ...");
    try {
      const r = await runPython(code, ex.tests, ex.packages ?? [], (s) =>
        setStatus(
          s === "loading-runtime"
            ? "טוען את סביבת Python בפעם הראשונה (כ-10–20 שניות)..."
            : s === "loading-packages"
              ? `טוען ${(ex.packages ?? []).join(", ")}...`
              : "מריץ בדיקות...",
        ),
      );
      setResult(r);
      const ok = !r.error && r.tests.length > 0 && r.tests.every((t) => t.passed);
      updateExercise(id, (e) => ({ ...e, code, attempts: (e.attempts ?? 0) + 1, passed: e.passed || ok }));
    } catch (e) {
      setRunError((e as Error).message);
    } finally {
      setStatus(null);
    }
  }

  async function hint() {
    // Static hints first; once those run out, ask Claude for a Socratic hint about the actual code.
    const staticLeft = ex.hints.filter((h) => !hints.includes(h));
    if (staticLeft.length) {
      setHints([...hints, staticLeft[0]]);
      updateExercise(id, (e) => ({ ...e, hintsUsed: (e.hintsUsed ?? 0) + 1 }));
      return;
    }
    setHintLoading(true);
    setApiError(null);
    try {
      const h = await api.hint({
        title: ex.title,
        task: ex.task,
        code,
        testReport: result ? formatTestReport(result) : undefined,
        hintsAlreadyShown: hints,
      });
      setHints([...hints, h]);
      updateExercise(id, (e) => ({ ...e, hintsUsed: (e.hintsUsed ?? 0) + 1 }));
    } catch (e) {
      setApiError((e as Error).message);
    } finally {
      setHintLoading(false);
    }
  }

  async function requestReview() {
    if (!code.trim()) return;
    setReviewLoading(true);
    setApiError(null);
    try {
      const fb = await api.feedback({
        kind: "exercise",
        phaseTitle: phaseLabel(ex.phase),
        title: ex.title,
        task: ex.task,
        referenceSolution: ex.solution,
        code,
        testReport: result ? formatTestReport(result) : undefined,
      });
      updateExercise(id, (e) => ({ ...e, code, review: fb }));
    } catch (e) {
      setApiError((e as Error).message);
    } finally {
      setReviewLoading(false);
    }
  }

  const attempted = (saved?.attempts ?? 0) > 0 || !!saved?.review || code !== (ex.starter ?? REVIEW_STARTER);

  return (
    <div className="space-y-5">
      <div>
        <Link href="/practice" className="text-sm text-muted hover:text-text">
          → כל התרגילים
        </Link>
        <h1 className="mt-1 text-2xl font-bold">{ex.title}</h1>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className="chip">{phaseLabel(ex.phase)}</span>
          <span className="chip">{ex.mode === "run" ? "▶ רץ בדפדפן עם בדיקות" : "code review של Claude"}</span>
          {saved?.passed && <span className="chip bg-good-soft text-good">✓ כל הבדיקות עברו</span>}
        </div>
      </div>

      <section className="card p-5">
        <h2 className="mb-2 font-bold">המשימה</h2>
        <p className="leading-7">
          <Rich text={ex.task} />
        </p>
      </section>

      <section className="space-y-3">
        <CodeEditor value={code} onChange={onChange} onRun={run} />
        <div className="flex flex-wrap gap-2">
          {ex.mode === "run" && (
            <button className="btn btn-primary" onClick={run} disabled={!!status}>
              {status ? "רץ..." : "▶ הרצת בדיקות"}
            </button>
          )}
          <button className="btn" onClick={hint} disabled={hintLoading}>
            {hintLoading
              ? "Claude חושב על רמז..."
              : hints.length < ex.hints.length
                ? `רמז (${hints.length + 1}/${ex.hints.length})`
                : "רמז מ-Claude על הקוד שלי"}
          </button>
          <button className={`btn ${ex.mode === "review" ? "btn-primary" : ""}`} onClick={requestReview} disabled={reviewLoading || !code.trim()}>
            {reviewLoading ? "Claude קורא את הקוד..." : "code review מ-Claude"}
          </button>
          <button
            className="btn ms-auto text-muted"
            onClick={() => {
              if (!showSolution && !attempted && !confirm("עוד לא ניסיתם. ניסיון כושל לפני הפתרון מלמד יותר מקריאת פתרון. להציג בכל זאת?")) return;
              setShowSolution((s) => !s);
              updateExercise(id, (e) => ({ ...e, solutionViewed: true }));
            }}
          >
            {showSolution ? "הסתרת הפתרון" : "פתרון לדוגמה"}
          </button>
        </div>
        {ex.mode === "run" && <p className="text-xs text-muted">Ctrl+Enter להרצה · Tab מוסיף 4 רווחים · הקוד נשמר אוטומטית</p>}
        {status && <Callout>{status}</Callout>}
        {runError && <Callout tone="bad">{runError}</Callout>}
        {apiError && <ErrorBox message={apiError} />}
      </section>

      {hints.length > 0 && (
        <section className="space-y-2">
          {hints.map((h, i) => (
            <Callout key={i} tone="warn">
              <strong>רמז {i + 1}: </strong>
              <Rich text={h} />
            </Callout>
          ))}
        </section>
      )}

      {result && (
        <section className="card space-y-3 p-5" aria-live="polite">
          <h2 className="font-bold">
            {passedAll
              ? "✓ כל הבדיקות עברו"
              : result.error
                ? "שגיאה בהרצה"
                : `${result.tests.filter((t) => t.passed).length}/${result.tests.length} בדיקות עברו`}
          </h2>
          {result.error && <CodeBlock code={result.error} />}
          {result.tests.length > 0 && (
            <ul className="space-y-1.5 text-sm">
              {result.tests.map((t) => (
                <li key={t.name} className={`rounded-lg px-3 py-2 ${t.passed ? "bg-good-soft" : "bg-bad-soft"}`}>
                  <span className="me-2">{t.passed ? "✓" : "✗"}</span>
                  <code dir="ltr">{t.name}</code>
                  {t.message && <div className="mt-1 text-muted">{t.message}</div>}
                </li>
              ))}
            </ul>
          )}
          {result.stdout.trim() && (
            <div>
              <div className="mb-1 text-sm text-muted">פלט</div>
              <CodeBlock code={result.stdout} />
            </div>
          )}
          {passedAll && (
            <Callout tone="good">מצוין. עכשיו בקשו code review: בדיקות עוברות לא אומרות שהקוד מוכן לייצור, וה-review מראה מה מראיין היה שואל.</Callout>
          )}
        </section>
      )}

      {saved?.review && <FeedbackView feedback={saved.review} title="code review" />}

      {showSolution && (
        <section className="space-y-2">
          <h2 className="font-bold">פתרון לדוגמה</h2>
          <p className="text-sm text-muted">אחרי שקראתם, סגרו אותו וכתבו את הפתרון מחדש מהזיכרון. זה החלק שמקבע.</p>
          <CodeBlock code={ex.solution} />
        </section>
      )}
    </div>
  );
}
