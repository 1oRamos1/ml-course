"use client";

import { useRef, useState } from "react";
import { Callout, PageHeader } from "@/components/ui";
import { exportProgress, importProgress, resetProgress } from "@/lib/progress";

const PRINCIPLES = [
  {
    title: "שליפה מהזיכרון (Retrieval Practice)",
    evidence: "מהטכניקות עם התועלת הגבוהה ביותר בסקירה של Dunlosky ועמיתיו (2013); Roediger & Karpicke (2006).",
    how: "מבחני שליפה בכל שלב, כרטיסיות שמחייבות להיזכר לפני שהופכים, וראיונות שבהם עונים בלי חומר.",
  },
  {
    title: "חזרה מרווחת (Spaced Repetition)",
    evidence: "חזרה מפוזרת על פני ימים עדיפה על לימוד מרוכז (Cepeda ועמיתים, 2006), ומדורגת גם היא בתועלת גבוהה אצל Dunlosky.",
    how: "אלגוריתם בסגנון SM-2 (של Anki) מחזיר כל כרטיס בדיוק לפני שהייתם שוכחים, במרווחים שגדלים.",
  },
  {
    title: "ערבוב (Interleaving)",
    evidence: "ערבוב סוגי בעיות משפר את היכולת לבחור את הכלי הנכון (Rohrer & Taylor, 2007).",
    how: "תור החזרה מערבב מושגים מכל השלבים, והראיונות מערבבים קטגוריות. בעבודה אמיתית אף אחד לא אומר לכם 'עכשיו זה RAG'.",
  },
  {
    title: "מבחן מקדים (Pretesting)",
    evidence: "ניסיון לענות לפני הלימוד, גם כשטועים, משפר את הלמידה שבאה אחריו (Richland ועמיתים, 2009).",
    how: "כל שלב נפתח בשלוש שאלות לפני החומר. הציון לא נספר.",
  },
  {
    title: "הסבר עצמי (Self-explanation / Feynman)",
    evidence: "הסבר במילים שלך חושף פערים שקריאה חוזרת מסתירה (Chi ועמיתים, 1994).",
    how: "בכל שלב מסבירים 3 מושגים בכתב, ו-Claude בודק דיוק, שלמות ודוגמה. העתקה של ההגדרה מקבלת ציון נמוך.",
  },
  {
    title: "דוגמאות פתורות, ואז תרגול (Worked Examples)",
    evidence: "למתחילים, דוגמה פתורה ואחריה תרגול עצמאי יעילה יותר מפתרון בעיות מאפס (Sweller, cognitive load theory).",
    how: "כל צלילה לעומק כוללת דוגמת קוד מלאה. אחריה מגיעים תרגילים עם רמזים מדורגים, והפתרון זמין רק אחרי ניסיון.",
  },
  {
    title: "תרגול מכוון עם משוב מיידי (Deliberate Practice)",
    evidence: "משוב יעיל עונה על שלוש שאלות: לאן אני הולך, איפה אני עכשיו, ומה הצעד הבא (Hattie & Timperley, 2007).",
    how: "כל משוב של Claude בנוי כך: קריטריונים עם ציון, מה עבד, מה לתקן ואיך, וצעד הבא אחד. בתרגילי הקוד יש גם בדיקות אוטומטיות שעונות מיד.",
  },
  {
    title: "למידת שליטה (Mastery Learning)",
    evidence: "מתקדמים רק כשהבסיס יציב (Bloom, 1968). פערים קטנים מצטברים לפערים גדולים.",
    how: "שליטה בשלב משלבת מבחן, הסבר, תרגילים, כרטיסיות והערכה עצמית. היעד הוא 80% לפני שממשיכים.",
  },
  {
    title: "למידה מבוססת פרויקט",
    evidence: "בתפקיד הזה מגייסים לפי מה שבניתם והסבירו, לא לפי תעודות.",
    how: "פרויקט אחד שגדל בשכבות לאורך כל המסלול, עם ביקורת לפי הגדרת 'סיימתם', ותרגילי בית במגבלת זמן כמו בראיון.",
  },
];

export default function MethodPage() {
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
    <div className="space-y-6">
      <PageHeader
        title="השיטה"
        subtitle="האפליקציה בנויה על טכניקות למידה שיש להן ראיות חזקות במחקר. קריאה חוזרת וסימון בטקסט מרגישים פרודוקטיביים, אבל התועלת שלהם נמוכה. כאן כל פעולה דורשת לשלוף, לייצר או ליישם."
      />
      <Callout>
        <strong>הלולאה בכל שלב:</strong> מבחן מקדים ← לימוד עם דוגמאות פתורות ← הסבר במילים שלך (משוב מ-Claude) ← מבחן שליפה ← תרגילים (בדיקות + code review) ←
        שכבה בפרויקט (ביקורת) ← חזרה מרווחת בימים הבאים.
      </Callout>
      <ul className="grid gap-3 sm:grid-cols-2">
        {PRINCIPLES.map((p) => (
          <li key={p.title} className="card p-5">
            <h2 className="font-bold">{p.title}</h2>
            <p className="mt-2 text-sm">{p.how}</p>
            <p className="mt-2 text-xs text-muted">{p.evidence}</p>
          </li>
        ))}
      </ul>

      <section className="card space-y-3 p-5">
        <h2 className="font-bold">שגרה מומלצת</h2>
        <ul className="list-disc space-y-1 ps-5 text-sm">
          <li>כל יום: 10 דקות חזרה מרווחת. זה ההרגל עם התשואה הגבוהה ביותר.</li>
          <li>3–4 פעמים בשבוע: סשן של 45–90 דקות על הצעד הבא בעמוד &quot;היום&quot;.</li>
          <li>פעם בשבוע: ראיון אחד בסימולציה, ושעתיים-שלוש על הפרויקט הראשי.</li>
          <li>כשתקועים בתרגיל: 20–30 דקות לבד, אז רמז, ורק אחר כך פתרון. ואחרי הפתרון: לכתוב שוב מהזיכרון.</li>
        </ul>
      </section>

      <section className="card space-y-3 p-5">
        <h2 className="font-bold">הנתונים שלכם</h2>
        <p className="text-sm text-muted">ההתקדמות נשמרת בדפדפן הזה בלבד. כדי לעבור מחשב או לגבות, ייצאו קובץ. ההגשות שלכם נשלחות ל-Claude רק כשמבקשים משוב.</p>
        <div className="flex flex-wrap gap-2">
          <button className="btn" onClick={download}>
            ייצוא התקדמות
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
    </div>
  );
}
