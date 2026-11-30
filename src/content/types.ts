export type Concept = [term: string, definition: string];

export interface DeepDive {
  title: string;
  /** Paragraphs. Inline `code` and **bold** are rendered. */
  body: string[];
  /** Optional worked example (Python). */
  example?: string;
  /** Question the learner answers to themselves before reading on (self-explanation). */
  selfCheck?: string;
}

export interface Phase {
  id: number;
  title: string;
  when: string;
  why: string;
  concepts: Concept[];
  /** May contain <b>…</b>. */
  bullets: string[];
  checks: string[];
  flow?: string[][];
  deepDives?: DeepDive[];
}

export interface QuizQuestion {
  p: number;
  q: string;
  o: string[];
  a: number;
  e: string;
}

export interface InterviewQuestion {
  c: string;
  q: string;
  a: string[];
}

export interface ProjectLayer {
  n: number;
  tag: string;
  t: string;
  d: string;
  items: string[];
  done: string;
}

export interface Exercise {
  id: string;
  phase: number;
  title: string;
  task: string;
  hints: string[];
  solution: string;
  /** run = executes in the browser with automatic tests; review = Claude reviews the code. */
  mode: "run" | "review";
  difficulty: 1 | 2 | 3;
  starter?: string;
  /** Python source defining test_* functions that use plain asserts. */
  tests?: string;
  /** Pyodide packages to load before running. */
  packages?: string[];
}

export interface Project {
  id: string;
  kind: "layer" | "takehome" | "ml";
  phase: number;
  title: string;
  description: string;
  items: string[];
  done: string;
  timebox?: string;
}

export interface Flashcard {
  id: string;
  phase: number;
  front: string;
  back: string;
}
