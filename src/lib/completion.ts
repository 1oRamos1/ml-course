import type { Lesson, Module } from "@/content/types";
import { lessonKey } from "@/content/course";
import type { LessonProgress, Progress } from "./progress";

export interface LessonStatus {
  read: boolean;
  quizAnswered: number;
  quizCorrect: number;
  quizTotal: number;
  practiceDone: number;
  practiceTotal: number;
  complete: boolean;
  /** 0..1, for progress bars: reading 1 part, each question and each exercise 1 part. */
  fraction: number;
}

export function practiceAttempted(lp: LessonProgress | undefined, id: string): boolean {
  const x = lp?.practice?.[id];
  return !!x && (x.choice !== undefined || !!x.answer?.trim());
}

export function lessonStatus(module: Module, lesson: Lesson, p: Progress): LessonStatus {
  const lp = p.lessons[lessonKey(module.id, lesson.id)];
  const answers = lp?.quiz ?? {};
  const quizAnswered = lesson.quiz.filter((_, i) => answers[i] !== undefined).length;
  const quizCorrect = lesson.quiz.filter((q, i) => answers[i] === q.answer).length;
  const practiceDone = lesson.practice.filter((x) => practiceAttempted(lp, x.id)).length;
  const read = !!lp?.read;
  const parts = 1 + lesson.quiz.length + lesson.practice.length;
  const done = (read ? 1 : 0) + quizAnswered + practiceDone;
  return {
    read,
    quizAnswered,
    quizCorrect,
    quizTotal: lesson.quiz.length,
    practiceDone,
    practiceTotal: lesson.practice.length,
    complete: read && quizAnswered === lesson.quiz.length && practiceDone === lesson.practice.length,
    fraction: done / parts,
  };
}

export function moduleFraction(module: Module, p: Progress): number {
  if (!module.lessons.length) return 0;
  return module.lessons.reduce((s, l) => s + lessonStatus(module, l, p).fraction, 0) / module.lessons.length;
}

export function projectDone(module: Module, p: Progress): boolean {
  return (p.projects[module.id]?.reviews?.length ?? 0) > 0;
}
