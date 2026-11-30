"use client";

import { useState } from "react";
import { Callout, PageHeader } from "@/components/ui";
import { monthlyCost } from "@/lib/cost";

const FIELDS = [
  { key: "requests", label: "פניות בחודש", step: 1000 },
  { key: "tokensIn", label: "טוקני קלט לפנייה (כולל הקשר RAG)", step: 100 },
  { key: "tokensOut", label: "טוקני פלט לפנייה", step: 50 },
  { key: "priceIn", label: "מחיר קלט ($ למיליון)", step: 0.1 },
  { key: "priceOut", label: "מחיר פלט ($ למיליון)", step: 0.5 },
  { key: "hebrew", label: "מכפיל עברית (טוקנים)", step: 0.05 },
  { key: "cachePct", label: "% מהקלט שנקרא מ-cache", step: 5 },
  { key: "batchPct", label: "% מהפניות דרך Batch", step: 5 },
  { key: "calls", label: "קריאות למודל לפנייה (סוכן)", step: 1 },
] as const;

type Key = (typeof FIELDS)[number]["key"];

const DEFAULTS: Record<Key, number> = {
  requests: 30000,
  tokensIn: 4000,
  tokensOut: 400,
  priceIn: 4,
  priceOut: 20,
  hebrew: 1.3,
  cachePct: 50,
  batchPct: 0,
  calls: 1,
};

const usd = (n: number) => (n >= 100 ? `$${Math.round(n).toLocaleString("en-US")}` : `$${n.toFixed(n < 1 ? 4 : 2)}`);

export default function CostPage() {
  const [v, setV] = useState(DEFAULTS);
  const r = monthlyCost({
    requests: v.requests,
    tokensIn: v.tokensIn,
    tokensOut: v.tokensOut,
    priceIn: v.priceIn,
    priceOut: v.priceOut,
    hebrewMultiplier: v.hebrew,
    cachePct: v.cachePct / 100,
    batchPct: v.batchPct / 100,
    calls: v.calls,
  });
  const low = r.total * 0.7;
  const high = r.total * 1.5;

  return (
    <div className="space-y-6">
      <PageHeader
        title="מחשבון עלות חודשית"
        subtitle='השאלה "כמה זה יעלה בחודש?" מגיעה בכל פגישת אפיון. תרגלו לענות עליה תוך דקה. המחירים כאן לדוגמה בלבד; בדקו את דף התמחור העדכני של הספק.'
      />
      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <section className="card grid gap-4 p-5 sm:grid-cols-2">
          {FIELDS.map((f) => (
            <label key={f.key} className="block text-sm">
              <span className="mb-1 block text-muted">{f.label}</span>
              <input
                type="number"
                inputMode="decimal"
                min={0}
                step={f.step}
                dir="ltr"
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-left tabular-nums outline-none focus:border-accent"
                value={v[f.key]}
                onChange={(e) => setV({ ...v, [f.key]: Math.max(0, Number(e.target.value) || 0) })}
              />
            </label>
          ))}
        </section>
        <section className="card space-y-3 p-5">
          <div>
            <div className="text-sm text-muted">עלות חודשית משוערת</div>
            <div className="text-3xl font-bold tabular-nums">{usd(r.total)}</div>
            <div className="text-sm text-muted tabular-nums">
              טווח להצגה ללקוח: {usd(low)}–{usd(high)}
            </div>
          </div>
          <div>
            <div className="text-sm text-muted">עלות לפנייה</div>
            <div className="text-xl font-bold tabular-nums">{usd(r.perRequest)}</div>
          </div>
          <dl className="space-y-1 border-t border-border pt-3 text-sm">
            <Row k="קלט (אחרי cache)" v={usd(r.inputCost)} />
            <Row k="פלט" v={usd(r.outputCost)} />
            <Row k="חיסכון מ-cache" v={usd(r.cacheSavings)} />
            <Row k="חיסכון מ-Batch" v={usd(r.batchSavings)} />
          </dl>
          <button className="btn w-full text-sm" onClick={() => setV(DEFAULTS)}>
            איפוס
          </button>
        </section>
      </div>

      <Callout>
        <strong>איך לנסח ללקוח:</strong> &quot;בהערכה של {v.requests.toLocaleString("he-IL")} פניות בחודש, עם הקשר של כ-{v.tokensIn.toLocaleString("he-IL")}{" "}
        טוקנים, העלות היא בסביבות {usd(low)}–{usd(high)} בחודש. אפשר להוריד אותה עם caching ומודל קטן לסיווג. זה לעומת X שעות עבודה שנחסכות.&quot; תמיד טווח, לא
        מספר אחד.
      </Callout>

      <section className="card p-5">
        <h2 className="mb-2 font-bold">מנופי הוזלה, לפי סדר</h2>
        <ol className="list-decimal space-y-1.5 ps-5 text-sm">
          <li>Prompt caching להנחיית המערכת ולהקשר קבוע. כמעט בחינם, חיסכון גדול.</li>
          <li>לקצר הקשר: פחות קטעים, reranking טוב יותר, ניקוי היסטוריה.</li>
          <li>Batch לכל מה שלא דחוף (סיווג לילי, סיכומים).</li>
          <li>מודל קטן למשימות פשוטות (ניתוב, סיווג), ומודל חזק רק במקום שצריך. למדוד באיכות, לא להניח.</li>
          <li>להגביל לולאות סוכן: מקסימום צעדים ותקציב טוקנים.</li>
        </ol>
      </section>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-2">
      <dt className="text-muted">{k}</dt>
      <dd className="tabular-nums">{v}</dd>
    </div>
  );
}
