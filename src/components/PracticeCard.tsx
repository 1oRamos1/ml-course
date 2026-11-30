"use client";

import Link from "next/link";
import { useState } from "react";
import type { DesignPractice, Practice, PredictPractice, ReviewPractice } from "@/content/types";
import { api } from "@/lib/api";
import { type PracticeProgress } from "@/lib/progress";
import { runPython } from "@/lib/python-runner";
import { optionOrder } from "@/lib/shuffle";
import { useSettings } from "@/lib/settings";
import { FeedbackView } from "./FeedbackView";
import { NumberedCode } from "./LessonContent";
import { Callout, CodeBlock, ErrorBox, Rich } from "./ui";

const KIND_LABEL = {
  predict: "קריאת קוד",
  review: "בקרה על עבודה של AI",
  design: "תכנון",
} as const;

export function PracticeCard({
  practice,
  index,
  lessonTitle,
  state,
  onChange,
}: {
  practice: Practice;
  index: number;
  lessonTitle: string;
  state: PracticeProgress;
  onChange: (fn: (x: PracticeProgress) => PracticeProgress) => void;
}) {
  return (
    <section className="card space-y-4 p-5" aria-labelledby={`p-${practice.id}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="chip">תרגיל {index + 1}</span>
        <span className="chip bg-accent-soft text-accent">{KIND_LABEL[practice.kind]}</span>
      </div>
      <h3 id={`p-${practice.id}`} className="text-lg font-bold">
        {practice.title}
      </h3>
      <p className="leading-7">
        <Rich text={practice.scenario} />
      </p>
      {practice.kind === "predict" && <Predict p={practice} state={state} onChange={onChange} />}
      {practice.kind !== "predict" && <WrittenAnswer p={practice} lessonTitle={lessonTitle} state={state} onChange={onChange} />}
    </section>
  );
}

function Predict({ p, state, onChange }: { p: PredictPractice; state: PracticeProgress; onChange: (fn: (x: PracticeProgress) => PracticeProgress) => void }) {
  const picked = state.choice;
  const done = picked !== undefined;
  const [output, setOutput] = useState<string | null>(null);
  const [running, setRunning] = useState<string | null>(null);
  const [runError, setRunError] = useState<string | null>(null);

  async function run() {
    setRunError(null);
    setRunning("מריץ...");
    try {
      const r = await runPython(p.code, undefined, [], (s) =>
        setRunning(s === "loading-runtime" ? "טוען Python בדפדפן בפעם הראשונה (כ-10 שניות)..." : "מריץ..."),
      );
      setOutput(r.error ? r.error : r.stdout || "(אין פלט)");
    } catch (e) {
      setRunError((e as Error).message);
    } finally {
      setRunning(null);
    }
  }

  return (
    <div className="space-y-3">
      <NumberedCode code={p.code} />
      <div className="font-medium">
        <Rich text={p.question} />
      </div>
      <div className="grid gap-2 sm:grid-cols-2" role="radiogroup">
        {optionOrder(p.id, p.options.length).map((n) => {
          const opt = p.options[n];
          let cls = "border-border hover:border-accent";
          if (done && n === p.answer) cls = "border-good bg-good-soft";
          else if (done && n === picked) cls = "border-bad bg-bad-soft";
          else if (done) cls = "border-border opacity-60";
          return (
            <button
              key={n}
              role="radio"
              aria-checked={picked === n}
              disabled={done}
              onClick={() => onChange((x) => ({ ...x, choice: n }))}
              className={`rounded-xl border px-4 py-3 text-start transition ${cls}`}
            >
              <Rich text={opt} />
            </button>
          );
        })}
      </div>
      {done && (
        <div className={`rounded-xl px-4 py-3 leading-7 ${picked === p.answer ? "bg-good-soft" : "bg-warn-soft"}`}>
          <strong>{picked === p.answer ? "נכון. " : "לא בדיוק. "}</strong>
          <Rich text={p.explain} />
        </div>
      )}
      {done && (
        <div className="flex flex-wrap gap-2">
          {p.runnable && (
            <button className="btn" onClick={run} disabled={!!running}>
              {running ? running : "▶ להריץ ולראות בעצמי"}
            </button>
          )}
          <button className="btn text-muted" onClick={() => onChange((x) => ({ ...x, choice: undefined }))}>
            לנסות שוב
          </button>
        </div>
      )}
      {output !== null && (
        <div>
          <div className="mb-1 text-sm text-muted">פלט</div>
          <CodeBlock code={output} />
        </div>
      )}
      {runError && <ErrorBox message={runError} />}
    </div>
  );
}

function WrittenAnswer({
  p,
  lessonTitle,
  state,
  onChange,
}: {
  p: ReviewPractice | DesignPractice;
  lessonTitle: string;
  state: PracticeProgress;
  onChange: (fn: (x: PracticeProgress) => PracticeProgress) => void;
}) {
  const settings = useSettings();
  const [draft, setDraft] = useState(state.answer ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const saved = !!state.answer?.trim();
  const tooShort = draft.trim().length < 30;

  async function submit() {
    const answer = draft.trim();
    onChange((x) => ({ ...x, answer }));
    if (!settings.apiKey) return; // Saved; without a key the learner compares with the reference answer.
    setLoading(true);
    setError(null);
    try {
      const feedback = await api.feedback(
        p.kind === "review"
          ? {
              kind: "review",
              lessonTitle,
              title: p.title,
              scenario: p.scenario,
              artifactLabel: p.artifactLabel,
              artifact: p.artifact,
              prompt: p.prompt,
              referenceIssues: p.issues,
              answer,
            }
          : { kind: "design", lessonTitle, title: p.title, scenario: p.scenario, prompt: p.prompt, rubric: p.rubric, sample: p.sample, answer },
      );
      onChange((x) => ({ ...x, answer, feedback }));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      {p.kind === "review" && (
        <div>
          <div className="mb-1 text-sm font-medium text-muted">{p.artifactLabel}</div>
          {p.lang && p.lang !== "text" ? <NumberedCode code={p.artifact} /> : <pre className="code-block whitespace-pre-wrap">{p.artifact}</pre>}
        </div>
      )}
      <label htmlFor={`a-${p.id}`} className="block font-medium leading-7">
        <Rich text={p.prompt} />
      </label>
      <textarea
        id={`a-${p.id}`}
        rows={p.kind === "design" ? 9 : 6}
        className="w-full rounded-xl border border-border bg-surface p-3 leading-7 outline-none focus:border-accent"
        placeholder={p.kind === "review" ? "מה הבעיות, למה הן חשובות, ומה הייתם מבקשים לתקן..." : "התשובה שלכם..."}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
      />
      <div className="flex flex-wrap items-center gap-2">
        <button className="btn btn-primary" onClick={submit} disabled={loading || tooShort}>
          {loading ? "Claude קורא את התשובה..." : settings.apiKey ? "שמירה וקבלת משוב" : "שמירת התשובה"}
        </button>
        <button
          className="btn"
          disabled={!saved}
          title={saved ? undefined : "קודם כתבו ושמרו תשובה"}
          onClick={() => onChange((x) => ({ ...x, revealed: !x.revealed }))}
        >
          {state.revealed ? "הסתרת התשובה לדוגמה" : "הצגת תשובה לדוגמה"}
        </button>
        {tooShort && <span className="text-sm text-muted">כתבו לפחות משפט או שניים</span>}
      </div>
      {!settings.apiKey && saved && !state.revealed && (
        <Callout>
          התשובה נשמרה. עכשיו השוו אותה לתשובה לדוגמה. כדי לקבל גם משוב אישי מ-Claude, הוסיפו מפתח API{" "}
          <Link href="/settings" className="font-medium text-accent underline">
            בעמוד ההגדרות
          </Link>
          .
        </Callout>
      )}
      {error && <ErrorBox message={error} />}
      {state.feedback && <FeedbackView feedback={state.feedback} />}
      {state.revealed && (
        <div className="rounded-xl border border-good/40 bg-good-soft p-4">
          <div className="mb-2 font-bold">{p.kind === "review" ? "מה בודק מנוסה היה מוצא" : "תשובה לדוגמה"}</div>
          {p.kind === "review" ? (
            <ol className="list-decimal space-y-1.5 ps-5 leading-7">
              {p.issues.map((x, i) => (
                <li key={i}>
                  <Rich text={x} />
                </li>
              ))}
            </ol>
          ) : (
            <>
              <pre className="code-block whitespace-pre-wrap" dir="auto">
                {p.sample}
              </pre>
              <div className="mt-3 text-sm font-medium">מה הופך תשובה לטובה:</div>
              <ul className="list-disc space-y-1 ps-5 text-sm leading-6">
                {p.rubric.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}
