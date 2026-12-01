import { describe, expect, it } from "vitest";
import { INTERVIEW, MODULES, getLesson } from "./course";
import { GLOSSARY } from "./glossary";

// Guards against content mistakes that would silently break a lesson.
describe("course content", () => {
  const lessons = MODULES.flatMap((m) => m.lessons.map((l) => ({ m, l })));

  it("has unique module, lesson and practice ids", () => {
    expect(new Set(MODULES.map((m) => m.id)).size).toBe(MODULES.length);
    for (const m of MODULES) expect(new Set(m.lessons.map((l) => l.id)).size).toBe(m.lessons.length);
    for (const { l } of lessons) expect(new Set(l.practice.map((p) => p.id)).size).toBe(l.practice.length);
  });

  it("every lesson has explanation, takeaways, review questions and practice", () => {
    for (const { m, l } of lessons) {
      const where = `${m.id}/${l.id}`;
      expect(l.blocks.length, where).toBeGreaterThan(5);
      expect(l.takeaways.length, where).toBeGreaterThan(2);
      expect(l.quiz.length, where).toBeGreaterThanOrEqual(3);
      expect(l.practice.length, where).toBeGreaterThanOrEqual(2);
    }
  });

  it("answers point at real options", () => {
    for (const { l } of lessons) {
      for (const q of l.quiz) expect(q.answer, q.q).toBeLessThan(q.options.length);
      for (const p of l.practice) if (p.kind === "predict") expect(p.answer, p.title).toBeLessThan(p.options.length);
    }
  });

  it("written modules have a project, upcoming modules list their lessons", () => {
    for (const m of MODULES) {
      if (m.lessons.length) expect(m.project, m.id).toBeDefined();
      else expect(m.upcoming?.length, m.id).toBeGreaterThan(0);
    }
    expect(INTERVIEW.length).toBeGreaterThan(5);
  });

  it("every glossary entry links to a real lesson, with no duplicate terms", () => {
    for (const e of GLOSSARY) {
      const [m, l] = e.lesson.split("/");
      expect(getLesson(m, l), e.term).toBeDefined();
    }
    expect(new Set(GLOSSARY.map((e) => e.term)).size).toBe(GLOSSARY.length);
  });
});
