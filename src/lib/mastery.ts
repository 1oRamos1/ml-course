import { EXERCISES, FLASHCARDS, PHASES, QUIZ } from "@/content";
import type { Progress } from "./progress";
import { isDue, isLearned } from "./srs";

export const MASTERY_THRESHOLD = 0.8;
/** How many concepts per phase the learner should explain back to Claude. */
export const EXPLAIN_TARGET = 3;

export interface PhaseMastery {
  score: number;
  quiz: number;
  checks: number;
  explain: number;
  exercises: number;
  cards: number;
}

/**
 * Mastery mixes several kinds of evidence, so no single shortcut (e.g. only ticking boxes) reaches 80%:
 * retrieval (quiz), self-assessment (checklist), generation (explain-back), application (exercises), memory (cards).
 */
export function phaseMastery(phaseId: number, p: Progress): PhaseMastery {
  const phase = PHASES.find((x) => x.id === phaseId);
  const pp = p.phases[phaseId] ?? {};
  const hasQuiz = QUIZ.some((q) => q.p === phaseId);
  const quiz = pp.quizBest ?? 0;
  const checks = phase && phase.checks.length ? Object.values(pp.checks ?? {}).filter(Boolean).length / phase.checks.length : 0;
  const explainedScores = Object.values(pp.explained ?? {})
    .sort((a, b) => b - a)
    .slice(0, EXPLAIN_TARGET);
  const explain = explainedScores.reduce((s, x) => s + x / 100, 0) / EXPLAIN_TARGET;
  const exs = EXERCISES.filter((e) => e.phase === phaseId);
  const exercises = exs.length
    ? exs.filter((e) => {
        const ep = p.exercises[e.id];
        return ep?.passed || (ep?.review?.score ?? 0) >= 70;
      }).length / exs.length
    : 0;
  const cards = FLASHCARDS.filter((c) => c.phase === phaseId);
  const cardScore = cards.length ? cards.filter((c) => isLearned(p.srs[c.id])).length / cards.length : 0;

  const parts: [number, number][] = [
    [quiz, hasQuiz ? 0.3 : 0],
    [checks, 0.15],
    [explain, 0.2],
    [exercises, exs.length ? 0.25 : 0],
    [cardScore, 0.1],
  ];
  const totalWeight = parts.reduce((s, [, w]) => s + w, 0);
  const score = parts.reduce((s, [v, w]) => s + v * w, 0) / totalWeight;
  return { score, quiz, checks, explain, exercises, cards: cardScore };
}

export function overallMastery(p: Progress): number {
  return PHASES.reduce((s, ph) => s + phaseMastery(ph.id, p).score, 0) / PHASES.length;
}

export function dueCards(p: Progress, now: number) {
  // Only cards from phases the learner has started, so the queue isn't flooded on day one.
  const started = new Set(PHASES.filter((ph) => ph.id === 0 || p.phases[ph.id] || p.phases[ph.id - 1]?.quizBest !== undefined).map((ph) => ph.id));
  return FLASHCARDS.filter((c) => started.has(c.phase) && isDue(p.srs[c.id], now));
}

export type NextAction = { label: string; href: string; detail: string };

/** The single most useful next step: the first unmastered phase, at its first incomplete stage. */
export function nextAction(p: Progress): NextAction {
  for (const ph of PHASES) {
    const m = phaseMastery(ph.id, p);
    if (m.score >= MASTERY_THRESHOLD) continue;
    const pp = p.phases[ph.id] ?? {};
    const base = `/learn/${ph.id}`;
    if (!pp.pretestDone && QUIZ.some((q) => q.p === ph.id))
      return { label: `שלב ${ph.id}: מבחן מקדים`, href: `${base}?step=pretest`, detail: `${ph.title}. שלוש שאלות לפני הלימוד, כדי לדעת מה כבר ידוע` };
    if (m.explain < 1)
      return {
        label: `שלב ${ph.id}: לימוד והסבר במילים שלך`,
        href: `${base}?step=study`,
        detail: `${ph.title}. קראו, ואז הסבירו ל-Claude ${EXPLAIN_TARGET} מושגים`,
      };
    if (m.quiz < MASTERY_THRESHOLD) return { label: `שלב ${ph.id}: מבחן שליפה`, href: `${base}?step=quiz`, detail: "צריך 80% כדי להתקדם" };
    const ex = EXERCISES.find((e) => e.phase === ph.id && !p.exercises[e.id]?.passed && (p.exercises[e.id]?.review?.score ?? 0) < 70);
    if (ex)
      return {
        label: `תרגיל: ${ex.title}`,
        href: `/practice/${ex.id}`,
        detail: `שלב ${ph.id} · ${ex.mode === "run" ? "עם בדיקות אוטומטיות" : "עם code review של Claude"}`,
      };
    return { label: `שלב ${ph.id}: רשימת "אני יודע/ת"`, href: `${base}?step=checks`, detail: "סמנו רק מה שאתם יכולים להדגים" };
  }
  return { label: "סימולציית ראיון", href: "/interview", detail: "כל השלבים בשליטה. זה הזמן לתרגל ראיונות" };
}
