"use client";

import { useSyncExternalStore } from "react";
import type { Feedback } from "./feedback-schema";
import type { CardState } from "./srs";

/**
 * All learner progress lives in the browser (localStorage), with export/import as a backup.
 * The app has a single learner, so there is no server-side database.
 */

export interface PhaseProgress {
  pretestDone?: boolean;
  /** Best retrieval-quiz score, 0..1. */
  quizBest?: number;
  quizAttempts?: number;
  checks?: Record<number, boolean>;
  /** Explain-it-back scores per concept term, 0..100. */
  explained?: Record<string, number>;
}

export interface ExerciseProgress {
  code?: string;
  passed?: boolean;
  attempts?: number;
  hintsUsed?: number;
  solutionViewed?: boolean;
  review?: Feedback;
}

export interface ProjectProgress {
  submission?: Record<string, string>;
  reviews?: { at: number; feedback: Feedback }[];
}

export interface InterviewRecord {
  at: number;
  question: string;
  score: number;
}

export interface Progress {
  version: 1;
  phases: Record<string, PhaseProgress>;
  srs: Record<string, CardState>;
  exercises: Record<string, ExerciseProgress>;
  projects: Record<string, ProjectProgress>;
  interviews: InterviewRecord[];
  /** Activity count per local day (YYYY-MM-DD), for the streak. */
  activity: Record<string, number>;
}

const KEY = "mlc-progress-v1";
const EMPTY: Progress = { version: 1, phases: {}, srs: {}, exercises: {}, projects: {}, interviews: [], activity: {} };

let cache: Progress | null = null;
const listeners = new Set<() => void>();

function load(): Progress {
  if (cache) return cache;
  try {
    const s = typeof window !== "undefined" ? window.localStorage.getItem(KEY) : null;
    cache = s ? { ...EMPTY, ...(JSON.parse(s) as Partial<Progress>) } : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function persist(p: Progress) {
  cache = p;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // Storage may be blocked (private mode); progress then lasts for this tab only.
  }
  listeners.forEach((l) => l());
}

export function today(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Immutable update helper. Every update also counts as activity for today. */
export function updateProgress(fn: (p: Progress) => Progress, countActivity = true) {
  let next = fn(load());
  if (countActivity) {
    const t = today();
    next = { ...next, activity: { ...next.activity, [t]: (next.activity[t] ?? 0) + 1 } };
  }
  persist(next);
}

export function updatePhase(id: number, fn: (p: PhaseProgress) => PhaseProgress) {
  updateProgress((p) => ({ ...p, phases: { ...p.phases, [id]: fn(p.phases[id] ?? {}) } }));
}

export function updateExercise(id: string, fn: (e: ExerciseProgress) => ExerciseProgress, countActivity = true) {
  updateProgress((p) => ({ ...p, exercises: { ...p.exercises, [id]: fn(p.exercises[id] ?? {}) } }), countActivity);
}

export function updateProject(id: string, fn: (e: ProjectProgress) => ProjectProgress) {
  updateProgress((p) => ({ ...p, projects: { ...p.projects, [id]: fn(p.projects[id] ?? {}) } }));
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, load, () => EMPTY);
}

/** True after hydration; use to avoid rendering localStorage-derived numbers on the server. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export function exportProgress(): string {
  return JSON.stringify(load(), null, 2);
}

export function importProgress(json: string) {
  const parsed = JSON.parse(json) as Progress;
  if (parsed?.version !== 1 || typeof parsed.phases !== "object") throw new Error("קובץ התקדמות לא תקין");
  persist({ ...EMPTY, ...parsed });
}

export function resetProgress() {
  persist(EMPTY);
}

export function streak(activity: Record<string, number>, now = new Date()): number {
  let n = 0;
  const d = new Date(now);
  // Today not done yet does not break the streak.
  if (!activity[today(d)]) d.setDate(d.getDate() - 1);
  while (activity[today(d)]) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/* ---------- clock ---------- */

let nowSnapshot = 0;
const clockListeners = new Set<() => void>();
let clockTimer: ReturnType<typeof setInterval> | null = null;

function subscribeClock(l: () => void) {
  if (!nowSnapshot) nowSnapshot = Date.now();
  clockListeners.add(l);
  clockTimer ??= setInterval(() => {
    nowSnapshot = Date.now();
    clockListeners.forEach((x) => x());
  }, 60_000);
  return () => {
    clockListeners.delete(l);
    if (!clockListeners.size && clockTimer) {
      clearInterval(clockTimer);
      clockTimer = null;
    }
  };
}

/** Current time, refreshed every minute. 0 during server render. */
export function useNow(): number {
  return useSyncExternalStore(
    subscribeClock,
    () => nowSnapshot || (nowSnapshot = Date.now()),
    () => 0,
  );
}
