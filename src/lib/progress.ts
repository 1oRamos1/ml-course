"use client";

import { useSyncExternalStore } from "react";
import type { Feedback } from "./feedback-schema";

/**
 * Learner progress lives in this browser (localStorage), with export/import as a backup.
 */

export interface PracticeProgress {
  /** Chosen option (predict) or written answer (review/design). */
  choice?: number;
  answer?: string;
  feedback?: Feedback;
  /** The reference answer was shown. */
  revealed?: boolean;
}

export interface LessonProgress {
  read?: boolean;
  /** Answers to the review questions, by question index. */
  quiz?: Record<number, number>;
  practice?: Record<string, PracticeProgress>;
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
  version: 2;
  lessons: Record<string, LessonProgress>;
  projects: Record<string, ProjectProgress>;
  interviews: InterviewRecord[];
  last?: { moduleId: string; lessonId: string };
  /** Question bank: last result per question id (true = answered correctly). */
  bank?: Record<string, boolean>;
}

const KEY = "mlc-progress-v2";
const EMPTY: Progress = { version: 2, lessons: {}, projects: {}, interviews: [] };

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

export function updateProgress(fn: (p: Progress) => Progress) {
  persist(fn(load()));
}

export function updateLesson(key: string, fn: (l: LessonProgress) => LessonProgress) {
  updateProgress((p) => ({ ...p, lessons: { ...p.lessons, [key]: fn(p.lessons[key] ?? {}) } }));
}

export function updatePractice(key: string, practiceId: string, fn: (x: PracticeProgress) => PracticeProgress) {
  updateLesson(key, (l) => ({ ...l, practice: { ...l.practice, [practiceId]: fn(l.practice?.[practiceId] ?? {}) } }));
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

/** True after hydration; use to avoid rendering localStorage-derived values on the server. */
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
  if (parsed?.version !== 2 || typeof parsed.lessons !== "object") throw new Error("קובץ התקדמות לא תקין");
  persist({ ...EMPTY, ...parsed });
}

export function resetProgress() {
  persist(EMPTY);
}
