"use client";

import { useCallback, useEffect, useState } from "react";
import { FLASHCARDS, PHASES, phaseLabel } from "@/content";
import type { Flashcard } from "@/content/types";
import { dueCards } from "@/lib/mastery";
import { updateProgress, useHydrated, useNow, useProgress } from "@/lib/progress";
import { seededShuffle } from "@/lib/shuffle";
import { type Grade, isLearned, newCard, previewIntervals, review } from "@/lib/srs";
import { Callout, PageHeader } from "@/components/ui";

const GRADES: { g: Grade; label: string; cls: string; key: string }[] = [
  { g: "again", label: "לא זכרתי", cls: "border-bad/50 hover:bg-bad-soft", key: "1" },
  { g: "hard", label: "בקושי", cls: "border-warn/50 hover:bg-warn-soft", key: "2" },
  { g: "good", label: "זכרתי", cls: "border-good/50 hover:bg-good-soft", key: "3" },
  { g: "easy", label: "קל", cls: "border-accent/50 hover:bg-accent-soft", key: "4" },
];

export default function ReviewPage() {
  const p = useProgress();
  const hydrated = useHydrated();
  const now = useNow();
  const [mode, setMode] = useState<"due" | "browse">("due");
  const [phaseFilter, setPhaseFilter] = useState<number | "all">("all");
  const learned = FLASHCARDS.filter((c) => isLearned(p.srs[c.id])).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="חזרה מרווחת"
        subtitle={`נסו להיזכר בהגדרה לפני שהופכים את הכרטיס, ודרגו ביושר. האלגוריתם מחזיר כל כרטיס בדיוק לפני שהייתם שוכחים אותו. ${learned}/${FLASHCARDS.length} כרטיסיות נלמדו.`}
      >
        <div className="flex gap-1 rounded-xl bg-surface-2 p-1 text-sm">
          <button className={`rounded-lg px-3 py-1.5 ${mode === "due" ? "bg-surface font-medium shadow-sm" : "text-muted"}`} onClick={() => setMode("due")}>
            לחזרה היום
          </button>
          <button
            className={`rounded-lg px-3 py-1.5 ${mode === "browse" ? "bg-surface font-medium shadow-sm" : "text-muted"}`}
            onClick={() => setMode("browse")}
          >
            כל הכרטיסיות
          </button>
        </div>
      </PageHeader>

      {mode === "due" && hydrated && now > 0 && <ReviewSession sessionStart={now} />}
      {mode === "due" && (
        <Callout>
          <strong>למה זה עובד:</strong> שליפה מהזיכרון מחזקת אותו יותר מקריאה חוזרת, ומרווחים שהולכים וגדלים מעבירים את הידע לזיכרון ארוך טווח. הכרטיסיות מכל
          השלבים מעורבבות (interleaving), כך שמתרגלים גם לזהות איזה מושג רלוונטי.
        </Callout>
      )}

      {mode === "browse" && (
        <div className="space-y-4">
          <select
            className="rounded-lg border border-border bg-surface px-3 py-2"
            value={phaseFilter}
            onChange={(e) => setPhaseFilter(e.target.value === "all" ? "all" : Number(e.target.value))}
            aria-label="סינון לפי שלב"
          >
            <option value="all">כל השלבים</option>
            {PHASES.map((ph) => (
              <option key={ph.id} value={ph.id}>
                {ph.id}. {ph.title}
              </option>
            ))}
          </select>
          <dl className="grid gap-3 sm:grid-cols-2">
            {FLASHCARDS.filter((c) => phaseFilter === "all" || c.phase === phaseFilter).map((c) => (
              <div key={c.id} className="card p-4">
                <dt className="flex items-center gap-2 font-bold">
                  <span dir="auto">{c.front}</span>
                  {isLearned(p.srs[c.id]) && <span className="chip ms-auto bg-good-soft text-good">נלמד</span>}
                </dt>
                <dd className="mt-1 text-sm">{c.back}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}

/** Mounted after hydration, so the queue can be built once from saved progress. */
function ReviewSession({ sessionStart }: { sessionStart: number }) {
  const p = useProgress();
  // Freeze the queue at session start so cards graded "again" come back at the end, not instantly.
  // Shuffled to interleave phases rather than going phase by phase.
  const [queue, setQueue] = useState<Flashcard[]>(() => seededShuffle(dueCards(p, sessionStart), sessionStart));
  const [flipped, setFlipped] = useState(false);
  const [doneCount, setDoneCount] = useState(0);
  const card = queue[0];

  const grade = useCallback(
    (g: Grade) => {
      if (!card) return;
      const t = Date.now();
      updateProgress((x) => ({ ...x, srs: { ...x.srs, [card.id]: review(x.srs[card.id] ?? newCard(t), g, t) } }));
      setQueue((q) => {
        const rest = q.slice(1);
        return g === "again" ? [...rest, card] : rest;
      });
      if (g !== "again") setDoneCount((n) => n + 1);
      setFlipped(false);
    },
    [card],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "TEXTAREA" || tag === "INPUT" || tag === "SELECT") return;
      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped) {
        const g = GRADES.find((x) => x.key === e.key);
        if (g) grade(g.g);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flipped, grade]);

  if (!card) {
    return (
      <div className="card p-8 text-center">
        <div className="text-3xl">✓</div>
        <p className="mt-2 text-lg font-medium">{doneCount > 0 ? `סיימתם ${doneCount} כרטיסיות. כל הכבוד.` : "אין כרטיסיות לחזרה כרגע."}</p>
        <p className="mt-1 text-muted">כרטיסיות של שלב חדש נכנסות לתור כשמתחילים אותו.</p>
      </div>
    );
  }

  const previews = previewIntervals(p.srs[card.id] ?? newCard(sessionStart), sessionStart);
  return (
    <div className="space-y-4">
      <div className="text-sm text-muted">
        נותרו {queue.length} · {phaseLabel(card.phase)}
      </div>
      <button
        onClick={() => setFlipped((f) => !f)}
        className="card flex min-h-[240px] w-full flex-col items-center justify-center p-6 text-center transition hover:border-accent"
        aria-label={flipped ? "הסתרת התשובה" : "הצגת התשובה"}
      >
        <div className="text-2xl font-bold" dir="auto">
          {card.front}
        </div>
        {flipped ? <p className="mt-4 max-w-xl leading-7">{card.back}</p> : <p className="mt-4 text-sm text-muted">היזכרו בתשובה, ואז לחצו או הקישו רווח</p>}
      </button>
      {flipped && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {GRADES.map(({ g, label, cls, key }) => (
            <button key={g} className={`btn flex-col border ${cls}`} onClick={() => grade(g)}>
              <span>{label}</span>
              <span className="text-xs text-muted">
                {previews[g]} · {key}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
