"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { MODULES } from "@/content/course";
import { TOPIC_LABEL, type QuizQuestion, type Topic } from "@/content/types";
import { NumberedCode } from "@/components/LessonContent";
import { PageHeader, ProgressBar, Rich } from "@/components/ui";
import { updateProgress, useHydrated, useProgress } from "@/lib/progress";
import { optionOrder, seededShuffle } from "@/lib/shuffle";

interface BankQuestion extends QuizQuestion {
  id: string;
  moduleId: string;
  moduleNumber: number;
  lessonTitle: string;
  lessonHref: string;
}

/** Every review question in the course, tagged with where it came from. */
const BANK: BankQuestion[] = MODULES.flatMap((m) =>
  m.lessons.flatMap((l) =>
    l.quiz.map((q, i) => ({
      ...q,
      id: `${m.id}/${l.id}/${i}`,
      moduleId: m.id,
      moduleNumber: m.number,
      lessonTitle: l.title,
      lessonHref: `/m/${m.id}/${l.id}/`,
    })),
  ),
);

const TOPICS = Object.keys(TOPIC_LABEL) as Topic[];
const SESSION_SIZES = [10, 20, 40] as const;

export default function QuestionBankPage() {
  // useSearchParams needs a Suspense boundary in a statically exported page.
  return (
    <Suspense>
      <QuestionBank />
    </Suspense>
  );
}

function QuestionBank() {
  const search = useSearchParams();
  const hydrated = useHydrated();
  const p = useProgress();
  const bank = useMemo(() => (hydrated ? (p.bank ?? {}) : {}), [hydrated, p.bank]);
  const [topics, setTopics] = useState<Set<Topic>>(new Set());
  const [moduleId, setModuleId] = useState<string>(() => search.get("module") ?? "all");
  const [onlyMistakes, setOnlyMistakes] = useState(false);
  const [size, setSize] = useState<(typeof SESSION_SIZES)[number]>(10);
  const [session, setSession] = useState<BankQuestion[] | null>(null);

  const pool = useMemo(
    () =>
      BANK.filter(
        (q) => (topics.size === 0 || topics.has(q.topic)) && (moduleId === "all" || q.moduleId === moduleId) && (!onlyMistakes || bank[q.id] === false),
      ),
    [topics, moduleId, onlyMistakes, bank],
  );

  const byTopic = TOPICS.map((t) => {
    const qs = BANK.filter((q) => q.topic === t);
    const answered = qs.filter((q) => bank[q.id] !== undefined);
    const correct = answered.filter((q) => bank[q.id]).length;
    return { t, total: qs.length, answered: answered.length, correct };
  }).filter((x) => x.total > 0);

  if (session) return <Session questions={session} onExit={() => setSession(null)} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="בנק שאלות"
        subtitle={`כל ${BANK.length} שאלות החזרה של הקורס במקום אחד. בחרו נושאים ותרגלו בסבבים קצרים, במעורבב. שאלות שטעיתם בהן נשמרות, ואפשר לחזור רק אליהן.`}
      />

      <section className="card space-y-5 p-5">
        <div>
          <div className="mb-2 font-bold">נושאים</div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setTopics(new Set())}
              aria-pressed={topics.size === 0}
              className={`rounded-full border px-3 py-1.5 text-sm ${topics.size === 0 ? "border-accent bg-accent-soft font-medium" : "border-border"}`}
            >
              הכל
            </button>
            {TOPICS.map((t) => {
              const on = topics.has(t);
              const count = BANK.filter((q) => q.topic === t).length;
              if (!count) return null;
              return (
                <button
                  key={t}
                  aria-pressed={on}
                  onClick={() => {
                    const next = new Set(topics);
                    if (on) next.delete(t);
                    else next.add(t);
                    setTopics(next);
                  }}
                  className={`rounded-full border px-3 py-1.5 text-sm ${on ? "border-accent bg-accent-soft font-medium" : "border-border"}`}
                >
                  {TOPIC_LABEL[t]} <span className="text-muted tabular-nums">({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <label className="w-full min-w-0 text-sm sm:w-auto">
            <span className="mb-1 block font-bold">מודול</span>
            <select
              className="w-full max-w-full rounded-lg border border-border bg-surface px-3 py-2 sm:w-auto"
              value={moduleId}
              onChange={(e) => setModuleId(e.target.value)}
            >
              <option value="all">כל המודולים</option>
              {MODULES.filter((m) => m.lessons.length).map((m) => (
                <option key={m.id} value={m.id}>
                  {m.number}. {m.title}
                </option>
              ))}
            </select>
          </label>
          <div className="text-sm">
            <span className="mb-1 block font-bold">אורך סבב</span>
            <div className="flex gap-1">
              {SESSION_SIZES.map((n) => (
                <button
                  key={n}
                  aria-pressed={size === n}
                  onClick={() => setSize(n)}
                  className={`rounded-lg border px-3 py-2 ${size === n ? "border-accent bg-accent-soft font-medium" : "border-border"}`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
          <label className="flex items-center gap-2 py-2 text-sm">
            <input type="checkbox" className="h-4 w-4 accent-[var(--accent)]" checked={onlyMistakes} onChange={(e) => setOnlyMistakes(e.target.checked)} />
            רק שאלות שטעיתי בהן
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button className="btn btn-primary" disabled={pool.length === 0} onClick={() => setSession(seededShuffle(pool, Date.now()).slice(0, size))}>
            להתחיל סבב ({Math.min(size, pool.length)} שאלות)
          </button>
          <span className="text-sm text-muted">{pool.length} שאלות מתאימות לבחירה</span>
        </div>
      </section>

      {hydrated && (
        <section className="card p-5">
          <h2 className="mb-3 font-bold">איפה אתם עומדים, לפי נושא</h2>
          <ul className="space-y-2.5 text-sm">
            {byTopic.map(({ t, total, answered, correct }) => (
              <li key={t} className="grid grid-cols-[7rem_1fr_auto] items-center gap-3">
                <span>{TOPIC_LABEL[t]}</span>
                <ProgressBar
                  value={answered ? correct / answered : 0}
                  tone={answered && correct / answered >= 0.8 ? "good" : "accent"}
                  label={TOPIC_LABEL[t]}
                />
                <span className="tabular-nums text-muted">
                  {answered ? `${Math.round((correct / answered) * 100)}%` : "—"} · {answered}/{total}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted">האחוז מחושב לפי התשובה האחרונה לכל שאלה. כשעונים נכון על שאלה שטעיתם בה, היא יוצאת מרשימת הטעויות.</p>
        </section>
      )}
    </div>
  );
}

function Session({ questions, onExit }: { questions: BankQuestion[]; onExit: () => void }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);
  const q = questions[i];

  function pick(n: number) {
    if (picked !== null) return;
    setPicked(n);
    const ok = n === q.answer;
    if (ok) setCorrect((c) => c + 1);
    updateProgress((x) => ({ ...x, bank: { ...x.bank, [q.id]: ok } }));
  }

  if (done) {
    return (
      <div className="card mx-auto max-w-xl space-y-4 p-6 text-center">
        <div className="text-4xl font-bold tabular-nums">
          {correct}/{questions.length}
        </div>
        <p className="text-muted">
          {correct === questions.length
            ? "מושלם."
            : correct / questions.length >= 0.8
              ? "טוב מאוד."
              : "שאלות שטעיתם בהן נשמרו. כדאי לחזור לשיעור שלהן ואז לתרגל רק אותן."}
        </p>
        <button className="btn btn-primary" onClick={onExit}>
          חזרה לבנק השאלות
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center gap-3 text-sm text-muted">
        <button className="btn whitespace-nowrap px-3 py-1.5 text-sm" onClick={onExit}>
          → יציאה
        </button>
        <ProgressBar value={i / questions.length} label="התקדמות בסבב" />
        <span className="tabular-nums whitespace-nowrap">
          {i + 1}/{questions.length}
        </span>
      </div>
      <section className="card space-y-3 p-5">
        <div className="flex flex-wrap gap-1.5 text-xs">
          <span className="chip">{TOPIC_LABEL[q.topic]}</span>
          <span className="chip">
            מודול {q.moduleNumber} · {q.lessonTitle}
          </span>
        </div>
        <h2 className="text-lg font-medium leading-8">
          <Rich text={q.q} />
        </h2>
        {q.code && <NumberedCode code={q.code} />}
        <div className="grid gap-2" role="radiogroup">
          {optionOrder(q.q, q.options.length).map((n) => {
            const opt = q.options[n];
            const shown = picked !== null;
            let cls = "border-border hover:border-accent";
            if (shown && n === q.answer) cls = "border-good bg-good-soft";
            else if (shown && n === picked) cls = "border-bad bg-bad-soft";
            else if (shown) cls = "border-border opacity-60";
            return (
              <button
                key={n}
                role="radio"
                aria-checked={picked === n}
                disabled={shown}
                onClick={() => pick(n)}
                className={`rounded-xl border px-4 py-3 text-start transition ${cls}`}
              >
                <Rich text={opt} />
              </button>
            );
          })}
        </div>
        {picked !== null && (
          <div className={`rounded-xl px-4 py-3 leading-7 ${picked === q.answer ? "bg-good-soft" : "bg-warn-soft"}`}>
            <strong>{picked === q.answer ? "נכון. " : "לא בדיוק. "}</strong>
            <Rich text={q.explain} />
            {picked !== q.answer && (
              <div className="mt-2 text-sm">
                <Link href={q.lessonHref} className="text-accent underline">
                  לחזור לשיעור: {q.lessonTitle}
                </Link>
              </div>
            )}
          </div>
        )}
      </section>
      {picked !== null && (
        <div className="flex justify-end">
          <button
            className="btn btn-primary"
            autoFocus
            onClick={() => {
              if (i + 1 >= questions.length) setDone(true);
              else {
                setI(i + 1);
                setPicked(null);
              }
            }}
          >
            {i + 1 >= questions.length ? "לסיכום" : "הבאה ←"}
          </button>
        </div>
      )}
    </div>
  );
}
