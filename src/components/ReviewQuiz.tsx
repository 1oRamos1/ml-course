"use client";

import { TOPIC_LABEL, type QuizQuestion } from "@/content/types";
import { NumberedCode } from "./LessonContent";
import { optionOrder } from "@/lib/shuffle";
import { Rich } from "./ui";

/**
 * Review questions on the material just explained. All questions on one page;
 * each answer is checked immediately with an explanation of why.
 */
export function ReviewQuiz({
  questions,
  answers,
  onAnswer,
  onReset,
}: {
  questions: QuizQuestion[];
  answers: Record<number, number>;
  onAnswer: (index: number, choice: number) => void;
  onReset: () => void;
}) {
  const answered = questions.filter((_, i) => answers[i] !== undefined).length;
  const correct = questions.filter((q, i) => answers[i] === q.answer).length;
  const finished = answered === questions.length;

  return (
    <div className="space-y-5">
      {questions.map((q, i) => {
        const picked = answers[i];
        const done = picked !== undefined;
        return (
          <section key={i} className="card space-y-3 p-5" aria-labelledby={`q-${i}`}>
            <div className="flex items-center gap-2 text-sm text-muted">
              <span>
                שאלה {i + 1} מתוך {questions.length}
              </span>
              <span className="chip">{TOPIC_LABEL[q.topic]}</span>
            </div>
            <h3 id={`q-${i}`} className="text-lg font-medium leading-8">
              <Rich text={q.q} />
            </h3>
            {q.code && <NumberedCode code={q.code} />}
            <div className="grid gap-2" role="radiogroup" aria-labelledby={`q-${i}`}>
              {optionOrder(q.q, q.options.length).map((n) => {
                const opt = q.options[n];
                let cls = "border-border hover:border-accent";
                if (done && n === q.answer) cls = "border-good bg-good-soft";
                else if (done && n === picked) cls = "border-bad bg-bad-soft";
                else if (done) cls = "border-border opacity-60";
                return (
                  <button
                    key={n}
                    role="radio"
                    aria-checked={picked === n}
                    disabled={done}
                    onClick={() => onAnswer(i, n)}
                    className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-start transition ${cls}`}
                  >
                    <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-xs">
                      {done && n === q.answer ? "✓" : done && n === picked ? "✗" : ""}
                    </span>
                    <Rich text={opt} />
                  </button>
                );
              })}
            </div>
            {done && (
              <div className={`rounded-xl px-4 py-3 text-[0.95rem] leading-7 ${picked === q.answer ? "bg-good-soft" : "bg-warn-soft"}`}>
                <strong>{picked === q.answer ? "נכון. " : "לא בדיוק. "}</strong>
                <Rich text={q.explain} />
              </div>
            )}
          </section>
        );
      })}

      {finished && (
        <div className="card flex flex-wrap items-center gap-4 p-5">
          <div className="text-3xl font-bold tabular-nums">
            {correct}/{questions.length}
          </div>
          <p className="flex-1 text-muted">
            {correct === questions.length
              ? "מצוין, הבנתם את החומר."
              : correct >= questions.length * 0.75
                ? "טוב מאוד. קראו שוב את ההסברים של השאלות שטעיתם בהן."
                : "כדאי לחזור להסבר על הנושאים שטעיתם בהם, ואז לנסות שוב."}
          </p>
          <button className="btn" onClick={onReset}>
            לענות שוב
          </button>
        </div>
      )}
    </div>
  );
}
