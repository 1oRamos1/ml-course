"use client";

import { useEffect, useRef, useState } from "react";
import { INTERVIEW, PRE_INTERVIEW } from "@/content";
import type { InterviewQuestion } from "@/content/types";
import { FeedbackView } from "@/components/FeedbackView";
import { Callout, PageHeader, ErrorBox } from "@/components/ui";
import { api } from "@/lib/api";
import type { Feedback } from "@/lib/feedback-schema";
import { updateProgress, useProgress } from "@/lib/progress";

type Turn = { role: "interviewer" | "candidate"; text: string };
const MAX_FOLLOWUPS = 2;
const ANSWER_SECONDS = 120;

export default function InterviewPage() {
  const p = useProgress();
  const categories = ["הכל", ...new Set(INTERVIEW.map((q) => q.c))];
  const [cat, setCat] = useState("הכל");
  const [q, setQ] = useState<InterviewQuestion | null>(null);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState<null | "followup" | "grade">(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [seconds, setSeconds] = useState(ANSWER_SECONDS);
  const [timerOn, setTimerOn] = useState(false);
  const [showChecklist, setShowChecklist] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!timerOn) return;
    const t = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [timerOn]);

  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }), [turns.length, feedback]);

  function start() {
    const pool = INTERVIEW.filter((x) => cat === "הכל" || x.c === cat);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setQ(pick);
    setTurns([{ role: "interviewer", text: pick.q }]);
    setDraft("");
    setFeedback(null);
    setError(null);
    setSeconds(ANSWER_SECONDS);
    setTimerOn(true);
  }

  const followUps = turns.filter((t) => t.role === "interviewer").length - 1;
  const req = (t: Turn[]) => ({ category: q!.c, question: q!.q, keyPoints: q!.a, transcript: t });

  async function answer() {
    if (!q || !draft.trim()) return;
    const t: Turn[] = [...turns, { role: "candidate", text: draft.trim() }];
    setTurns(t);
    setDraft("");
    setTimerOn(false);
    if (followUps >= MAX_FOLLOWUPS) return grade(t);
    setLoading("followup");
    setError(null);
    try {
      const fq = await api.interviewFollowUp(req(t));
      setTurns([...t, { role: "interviewer", text: fq }]);
      setSeconds(ANSWER_SECONDS);
      setTimerOn(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(null);
    }
  }

  async function grade(t = turns) {
    if (!q || !t.some((x) => x.role === "candidate")) return;
    setLoading("grade");
    setError(null);
    setTimerOn(false);
    try {
      const fb = await api.interviewGrade(req(t));
      setFeedback(fb);
      updateProgress((x) => ({ ...x, interviews: [...x.interviews, { at: Date.now(), question: q.q, score: fb.score }] }));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(null);
    }
  }

  const recent = p.interviews.slice(-5).reverse();
  const done = !!feedback;

  return (
    <div className="space-y-6">
      <PageHeader
        title="סימולציית ראיון"
        subtitle="Claude משחק מראיין: שואל שאלה, לוחץ עם עד שתי שאלות המשך על החלק החלש בתשובה, ובסוף נותן ציון לפי קריטריונים. ענו במבנה: הקשר ← החלטה ← למה ← מה הייתי מודד."
      />

      {!q && (
        <section className="card space-y-4 p-5">
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="קטגוריה">
            {categories.map((c) => (
              <button
                key={c}
                role="radio"
                aria-checked={cat === c}
                className={`rounded-full border px-3 py-1.5 text-sm ${cat === c ? "border-accent bg-accent-soft" : "border-border"}`}
                onClick={() => setCat(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <button className="btn btn-primary" onClick={start}>
            להתחיל ראיון
          </button>
          <Callout>טיפ: ענו קודם בקול, כאילו אתם בחדר, ורק אחר כך כתבו את עיקרי התשובה. בראיון אמיתי אין זמן לנסח.</Callout>
        </section>
      )}

      {q && (
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-muted">
            <span className="chip">{q.c}</span>
            <span>
              שאלות המשך: {Math.max(0, followUps)}/{MAX_FOLLOWUPS}
            </span>
            {!done && (
              <span className={`ms-auto tabular-nums ${seconds === 0 ? "text-bad" : ""}`} aria-live="off">
                ⏱ {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
              </span>
            )}
          </div>
          <ol className="space-y-3">
            {turns.map((t, i) => (
              <li key={i} className={`flex ${t.role === "candidate" ? "justify-end" : ""}`}>
                <div className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-4 py-3 ${t.role === "interviewer" ? "card" : "bg-accent-soft"}`}>
                  <div className="mb-1 text-xs text-muted">{t.role === "interviewer" ? "מראיין/ת" : "אתם"}</div>
                  {t.text}
                </div>
              </li>
            ))}
          </ol>
          {loading === "followup" && <p className="text-sm text-muted">המראיין חושב על שאלת המשך...</p>}

          {!done && turns.at(-1)?.role === "interviewer" && !loading && (
            <div className="space-y-2">
              <textarea
                rows={6}
                className="w-full rounded-xl border border-border bg-surface p-3 outline-none focus:border-accent"
                placeholder="התשובה שלכם..."
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                aria-label="התשובה שלכם"
              />
              <div className="flex flex-wrap gap-2">
                <button className="btn btn-primary" onClick={answer} disabled={!draft.trim()}>
                  {followUps >= MAX_FOLLOWUPS ? "לענות ולקבל ציון" : "לענות"}
                </button>
                {turns.some((t) => t.role === "candidate") && (
                  <button className="btn" onClick={() => grade()}>
                    לסיים ולקבל ציון עכשיו
                  </button>
                )}
              </div>
            </div>
          )}
          {loading === "grade" && <p className="text-sm text-muted">Claude מעריך את כל הראיון...</p>}
          {error && <ErrorBox message={error} />}
          {feedback && <FeedbackView feedback={feedback} title="הערכת הראיון" />}
          {feedback && (
            <details className="card p-4">
              <summary className="cursor-pointer font-medium">נקודות לתשובה טובה</summary>
              <ul className="mt-2 list-disc space-y-1 ps-5 text-sm">
                {q.a.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </details>
          )}
          {(feedback || error) && (
            <div className="flex gap-2">
              <button className="btn btn-primary" onClick={start}>
                שאלה חדשה
              </button>
              <button className="btn" onClick={() => setQ(null)}>
                בחירת קטגוריה
              </button>
            </div>
          )}
          <div ref={endRef} />
        </section>
      )}

      {recent.length > 0 && (
        <section className="card p-5">
          <h2 className="mb-2 font-bold">ראיונות אחרונים</h2>
          <ul className="space-y-1.5 text-sm">
            {recent.map((r) => (
              <li key={r.at} className="flex gap-3">
                <span className="w-10 shrink-0 font-bold tabular-nums">{r.score}</span>
                <span className="line-clamp-1 text-muted">{r.question}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card p-5">
        <button className="flex w-full items-center justify-between font-bold" onClick={() => setShowChecklist((s) => !s)} aria-expanded={showChecklist}>
          רשימת בדיקה לפני ראיון אמיתי
          <span className="text-muted">{showChecklist ? "−" : "+"}</span>
        </button>
        {showChecklist && (
          <ul className="mt-3 list-disc space-y-1 ps-5 text-sm">
            {PRE_INTERVIEW.map((x, i) => (
              <li key={i}>{x}</li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
