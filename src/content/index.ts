import raw from "./prep-data.json";
import { RUNNABLE_EXERCISES } from "./extra-exercises";
import { PHASE0, PHASE0_EXERCISES, PHASE0_PROJECT, PHASE0_QUIZ } from "./phase0";
import type { Concept, Exercise, Flashcard, InterviewQuestion, Phase, Project, ProjectLayer, QuizQuestion } from "./types";

interface RawExercise {
  p: number;
  t: string;
  task: string;
  hint: string;
  sol: string;
}

interface RawData {
  PHASES: Phase[];
  LAYERS: ProjectLayer[];
  EXTRA_CARDS: [number, string, string][];
  QUIZ: QuizQuestion[];
  INTERVIEW: InterviewQuestion[];
  PRE_INTERVIEW: string[];
  WEEKS: [string, string, string][];
  TAKEHOME: [string, string, string][];
  EXERCISES: RawExercise[];
}

const data = raw as unknown as RawData;

export const PHASES: Phase[] = [PHASE0, ...data.PHASES];

export const QUIZ: QuizQuestion[] = [...PHASE0_QUIZ, ...data.QUIZ];

export const INTERVIEW: InterviewQuestion[] = data.INTERVIEW;
export const PRE_INTERVIEW: string[] = data.PRE_INTERVIEW;

export const WEEKS: { weeks: string; title: string; focus: string }[] = [
  { weeks: "0–1", title: "יסודות ML", focus: "numpy, pandas, baseline ב-scikit-learn, מדדים, embeddings" },
  ...data.WEEKS.map(([weeks, title, focus]) => ({ weeks, title, focus })),
];

/** Exercises from the prep file whose topic now has a runnable version. Keyed by their index. */
const REPLACED_BY_RUNNABLE: Record<number, string> = { 3: "rag-scratch", 8: "pii-mask" };

const reviewExercises: Exercise[] = data.EXERCISES.map((e, i) => ({
  id: REPLACED_BY_RUNNABLE[i] ? `${REPLACED_BY_RUNNABLE[i]}-review` : `ex-${i + 1}`,
  phase: e.p,
  title: e.t,
  task: e.task,
  hints: [e.hint],
  solution: e.sol,
  mode: "review" as const,
  difficulty: (e.p <= 1 ? 1 : e.p <= 3 ? 2 : 3) as 1 | 2 | 3,
})).filter((e) => !e.id.endsWith("-review"));

export const EXERCISES: Exercise[] = [...PHASE0_EXERCISES, ...RUNNABLE_EXERCISES, ...reviewExercises].sort(
  (a, b) => a.phase - b.phase || (a.mode === b.mode ? 0 : a.mode === "run" ? -1 : 1),
);

/** Which phase each project layer belongs to (layer n roughly follows phase n). */
const LAYER_PHASE: Record<number, number> = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7 };
/** Phase after which each take-home is due, parsed from its "when" text. */
function takehomePhase(when: string): number {
  const m = when.match(/שלב (\d)/);
  return m ? Number(m[1]) : 6;
}

export const PROJECTS: Project[] = [
  PHASE0_PROJECT,
  ...data.LAYERS.map((l) => ({
    id: `layer-${l.n}`,
    kind: "layer" as const,
    phase: LAYER_PHASE[l.n] ?? l.n,
    title: `שכבה ${l.n}: ${l.t}`,
    description: l.d,
    items: l.items,
    done: l.done,
    timebox: `תגית git: ${l.tag}`,
  })),
  ...data.TAKEHOME.map(([when, t, d], i) => ({
    id: `takehome-${i + 1}`,
    kind: "takehome" as const,
    phase: takehomePhase(when),
    title: t,
    description: d,
    items: [d],
    done: "עמדתם במגבלת הזמן, ויש תוצר שאפשר להציג (קוד, מסמך או סיכום) עם מדידה או נימוק.",
    timebox: when,
  })),
];

function slug(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
}

export const FLASHCARDS: Flashcard[] = [
  ...PHASES.flatMap((p) => p.concepts.map(([term, def]: Concept) => ({ id: `c-${p.id}-${slug(term)}`, phase: p.id, front: term, back: def }))),
  ...data.EXTRA_CARDS.map(([phase, term, def]) => ({ id: `x-${phase}-${slug(term)}`, phase, front: term, back: def })),
];

export function getPhase(id: number): Phase | undefined {
  return PHASES.find((p) => p.id === id);
}

export function phaseLabel(id: number): string {
  const p = getPhase(id);
  return p ? `שלב ${id} · ${p.title}` : `שלב ${id}`;
}
