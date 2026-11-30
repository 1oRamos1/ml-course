/**
 * Course content model.
 * Course → modules → lessons. Each lesson: explanation first, then review questions, then practice.
 * Practice focuses on reading code and overseeing AI work, not on writing code from scratch.
 */

/** Inline text supports **bold** and `code`. */
export type Block =
  | { type: "h"; text: string }
  | { type: "p"; text: string }
  | { type: "list"; items: string[]; ordered?: boolean }
  | { type: "callout"; tone: "example" | "tip" | "warn" | "analogy" | "key"; title?: string; text: string }
  | { type: "code"; code: string; lang?: string; caption?: string }
  /** Code explained piece by piece: each step names the lines and explains them. */
  | { type: "walkthrough"; code: string; lang?: string; caption?: string; steps: { lines: string; text: string }[] }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "flow"; steps: string[]; caption?: string };

/** The skill a question trains. Used to filter the question bank. */
export type Topic = "concepts" | "code" | "architecture" | "models" | "llm" | "cost" | "security" | "evals" | "customer";

export const TOPIC_LABEL: Record<Topic, string> = {
  concepts: "מושגים",
  code: "הבנת קוד",
  architecture: "ארכיטקטורה",
  models: "בחירת מודלים",
  llm: "עבודה עם LLM",
  cost: "עלות וביצועים",
  security: "אבטחה ופרטיות",
  evals: "איכות ובדיקות",
  customer: "עבודה מול לקוח",
};

export interface QuizQuestion {
  q: string;
  /** Optional code shown with the question. */
  code?: string;
  options: string[];
  answer: number;
  explain: string;
  topic: Topic;
}

interface PracticeBase {
  id: string;
  title: string;
  /** Situation the learner is in. */
  scenario: string;
}

/** Read code, predict what it does. Auto-checked. */
export interface PredictPractice extends PracticeBase {
  kind: "predict";
  code: string;
  lang?: string;
  question: string;
  options: string[];
  answer: number;
  explain: string;
  /** Pure Python that can run in the browser to confirm the answer. */
  runnable?: boolean;
}

/** Review work an AI produced (code, plan, answer). Free text, Claude compares with the known issues. */
export interface ReviewPractice extends PracticeBase {
  kind: "review";
  artifact: string;
  artifactLabel: string;
  lang?: string;
  prompt: string;
  /** What a good reviewer should catch, most important first. Shown after the attempt. */
  issues: string[];
}

/** Plan or decide: write a short plan, prompt, spec or recommendation. Claude grades against the rubric. */
export interface DesignPractice extends PracticeBase {
  kind: "design";
  prompt: string;
  rubric: string[];
  /** A good answer, shown after the attempt. */
  sample: string;
}

export type Practice = PredictPractice | ReviewPractice | DesignPractice;

export interface Lesson {
  id: string;
  title: string;
  minutes: number;
  /** One sentence: what you will be able to do after the lesson. */
  goal: string;
  blocks: Block[];
  takeaways: string[];
  quiz: QuizQuestion[];
  practice: Practice[];
}

export interface ModuleProject {
  title: string;
  brief: string;
  deliverables: string[];
  rubric: string[];
  tips?: string[];
}

export interface Module {
  id: string;
  number: number;
  title: string;
  description: string;
  /** Lessons not written yet are listed by title only. */
  lessons: Lesson[];
  upcoming?: string[];
  project?: ModuleProject;
}

export interface InterviewQuestion {
  category: string;
  q: string;
  keyPoints: string[];
}
