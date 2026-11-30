"use client";

import { useMemo, useState } from "react";
import type { QuizQuestion } from "@/content/types";
import { seededShuffle as shuffle } from "@/lib/shuffle";

/**
 * Retrieval practice: one question at a time, commit to an answer, then see the explanation.
 * Answering before seeing the answer is what makes it a memory exercise rather than re-reading.
 */
export function Quiz({ questions, onFinish, intro }: { questions: QuizQuestion[]; onFinish: (score: number) => void; intro?: string }) {
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));
  const order = useMemo(() => shuffle(questions, seed), [questions, seed]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [finished, setFinished] = useState(false);

  if (!questions.length) return <p className="text-muted">אין שאלות לשלב הזה.</p>;

  if (finished) {
    const score = correct / order.length;
    return (
      <div className="card p-5 text-center">
        <div className="text-4xl font-bold tabular-nums">
          {correct}/{order.length}
        </div>
        <p className="mt-2 text-muted">
          {score >= 0.8 ? "מצוין. החומר נשלף מהזיכרון, לא רק מזוהה." : "שאלות שטעיתם בהן הן בדיוק המקום שבו הלמידה קורית. חזרו לחומר ונסו שוב מחר."}
        </p>
        <button
          className="btn mt-4"
          onClick={() => {
            setSeed(seed + 1);
            setI(0);
            setPicked(null);
            setCorrect(0);
            setFinished(false);
          }}
        >
          שוב, בסדר אחר
        </button>
      </div>
    );
  }

  const q = order[i];
  const answered = picked !== null;

  function pick(n: number) {
    if (answered) return;
    setPicked(n);
    if (n === q.a) setCorrect((c) => c + 1);
  }

  function next() {
    if (i + 1 >= order.length) {
      setFinished(true);
      onFinish(correct / order.length);
    } else {
      setI(i + 1);
      setPicked(null);
    }
  }

  return (
    <div className="card space-y-4 p-5">
      {intro && i === 0 && !answered && <p className="text-sm text-muted">{intro}</p>}
      <div className="flex items-center justify-between text-sm text-muted">
        <span>
          שאלה {i + 1} מתוך {order.length}
        </span>
        <span className="tabular-nums">{correct} נכונות</span>
      </div>
      <h3 className="text-lg font-medium">{q.q}</h3>
      <div className="grid gap-2">
        {q.o.map((opt, n) => {
          let cls = "border-border hover:border-accent";
          if (answered && n === q.a) cls = "border-good bg-good-soft";
          else if (answered && n === picked) cls = "border-bad bg-bad-soft";
          else if (answered) cls = "border-border opacity-60";
          return (
            <button key={n} onClick={() => pick(n)} disabled={answered} className={`rounded-xl border px-4 py-3 text-start transition ${cls}`}>
              {opt}
            </button>
          );
        })}
      </div>
      {answered && (
        <div className={`rounded-xl px-4 py-3 text-sm ${picked === q.a ? "bg-good-soft" : "bg-warn-soft"}`}>
          <strong>{picked === q.a ? "נכון. " : "לא בדיוק. "}</strong>
          {q.e}
        </div>
      )}
      {answered && (
        <div className="flex justify-end">
          <button className="btn btn-primary" onClick={next} autoFocus>
            {i + 1 >= order.length ? "לסיכום" : "הבאה ←"}
          </button>
        </div>
      )}
    </div>
  );
}
