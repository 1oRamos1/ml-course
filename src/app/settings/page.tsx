"use client";

import { useRef, useState } from "react";
import { Callout, PageHeader } from "@/components/ui";
import { testKey } from "@/lib/claude";
import { DEFAULT_MODEL, type Effort, saveSettings, useSettings } from "@/lib/settings";
import { exportProgress, importProgress, resetProgress, useHydrated } from "@/lib/progress";

const MODELS = [
  { id: "claude-opus-5-5", label: "Claude Opus 5.5 (מומלץ)" },
  { id: "claude-sonnet-5-5", label: "Claude Sonnet 5.5 (זול יותר)" },
  { id: "claude-haiku-5-5", label: "Claude Haiku 5.5 (הכי זול)" },
];

export default function SettingsPage() {
  return useHydrated() ? <SettingsForm /> : null;
}

function SettingsForm() {
  const settings = useSettings();
  const [key, setKey] = useState(settings.apiKey);
  const [show, setShow] = useState(false);
  const [status, setStatus] = useState<{ tone: "good" | "bad" | "info"; text: string } | null>(null);
  const [testing, setTesting] = useState(false);

  async function save() {
    const trimmed = key.trim();
    saveSettings({ apiKey: trimmed });
    if (!trimmed) {
      setStatus({ tone: "info", text: "המפתח נמחק מהדפדפן הזה." });
      return;
    }
    setTesting(true);
    setStatus({ tone: "info", text: "בודק את המפתח..." });
    try {
      await testKey(trimmed, settings.model || DEFAULT_MODEL);
      setStatus({ tone: "good", text: "המפתח נשמר ועובד. אפשר לקבל משוב." });
    } catch (e) {
      setStatus({ tone: "bad", text: `המפתח נשמר, אבל הבדיקה נכשלה: ${(e as Error).message}` });
    } finally {
      setTesting(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="הגדרות" subtitle="המשוב, הרמזים והראיונות משתמשים ב-Claude דרך מפתח API שלכם. כל השאר עובד גם בלי מפתח." />

      <section className="card space-y-4 p-5">
        <h2 className="font-bold">מפתח API של Claude</h2>
        <p className="text-sm text-muted">יוצרים מפתח ב-platform.claude.com, תחת API Keys. התשלום לפי שימוש: משוב אחד עולה בדרך כלל סנטים בודדים.</p>
        <div className="flex flex-wrap gap-2">
          <input
            type={show ? "text" : "password"}
            dir="ltr"
            autoComplete="off"
            spellCheck={false}
            placeholder="sk-ant-..."
            aria-label="מפתח API"
            className="min-w-0 flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-left font-mono text-sm outline-none focus:border-accent"
            value={key}
            onChange={(e) => setKey(e.target.value)}
          />
          <button className="btn" onClick={() => setShow((s) => !s)}>
            {show ? "הסתרה" : "הצגה"}
          </button>
          <button className="btn btn-primary" onClick={save} disabled={testing}>
            {testing ? "בודק..." : "שמירה ובדיקה"}
          </button>
        </div>
        {status && <Callout tone={status.tone}>{status.text}</Callout>}
        <Callout tone="warn">
          <strong>איפה המפתח נשמר:</strong> רק בדפדפן הזה (localStorage), והוא נשלח רק ל-api.anthropic.com. הוא לא נשמר באתר ולא בריפו. אל תזינו אותו במחשב
          משותף. מומלץ להגדיר למפתח מגבלת הוצאה חודשית בקונסולה של Anthropic.
        </Callout>
      </section>

      <section className="card grid gap-4 p-5 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1 block font-medium">מודל</span>
          <select
            className="w-full rounded-lg border border-border bg-surface px-3 py-2"
            value={settings.model}
            onChange={(e) => saveSettings({ model: e.target.value })}
          >
            {MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">עומק חשיבה (effort)</span>
          <select
            className="w-full rounded-lg border border-border bg-surface px-3 py-2"
            value={settings.effort}
            onChange={(e) => saveSettings({ effort: e.target.value as Effort })}
          >
            <option value="low">נמוך: מהיר וזול</option>
            <option value="medium">בינוני (ברירת מחדל)</option>
            <option value="high">גבוה: משוב מעמיק יותר</option>
          </select>
        </label>
        <p className="text-xs text-muted sm:col-span-2">ביקורת על פרויקטים רצה תמיד בעומק גבוה, ורמזים בעומק נמוך.</p>
      </section>
      <DataSection />
    </div>
  );
}

function DataSection() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ tone: "good" | "bad"; text: string } | null>(null);

  function download() {
    const blob = new Blob([exportProgress()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ml-course-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function upload(file: File) {
    try {
      importProgress(await file.text());
      setMsg({ tone: "good", text: "ההתקדמות נטענה." });
    } catch (e) {
      setMsg({ tone: "bad", text: (e as Error).message });
    }
  }

  return (
    <section className="card space-y-3 p-5">
      <h2 className="font-bold">ההתקדמות שלכם</h2>
      <p className="text-sm text-muted">ההתקדמות נשמרת בדפדפן הזה בלבד. כדי לעבור מחשב או לגבות, ייצאו קובץ וטענו אותו במחשב השני.</p>
      <div className="flex flex-wrap gap-2">
        <button className="btn" onClick={download}>
          ייצוא לקובץ
        </button>
        <button className="btn" onClick={() => fileRef.current?.click()}>
          ייבוא מקובץ
        </button>
        <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        <button
          className="btn ms-auto text-bad"
          onClick={() => {
            if (confirm("למחוק את כל ההתקדמות? אי אפשר לבטל.")) {
              resetProgress();
              setMsg({ tone: "good", text: "ההתקדמות אופסה." });
            }
          }}
        >
          איפוס
        </button>
      </div>
      {msg && <Callout tone={msg.tone}>{msg.text}</Callout>}
    </section>
  );
}
