import type { Lesson } from "../../types";

export const L1_READING: Lesson = {
  id: "reading-code",
  title: "לקרוא קוד שלא כתבתם",
  minutes: 35,
  goal: "לפתח שיטה לקריאת קוד לא מוכר (של סוכן AI או של צוות אחר), ולהכיר את מבני השפה שחוזרים בכל קוד Python ו-TypeScript.",
  blocks: [
    { type: "h", text: "המיומנות החשובה של התקופה" },
    {
      type: "p",
      text: "סוכני קוד כותבים היום חלק גדול מהקוד. זה לא אומר שלא צריך להבין קוד; זה אומר שהמיומנות עברה **מכתיבה לקריאה ושיפוט**. מי שמבקש מסוכן לבנות משהו ולא יודע לקרוא את התוצאה, לא יכול לדעת אם היא נכונה, בטוחה, או עושה את מה שביקש. כ-AI Solutions Engineer, תקראו הרבה יותר קוד ממה שתכתבו: של סוכנים, של צוות הלקוח, של ספריות.",
    },
    {
      type: "callout",
      tone: "key",
      title: "המטרה בקריאה",
      text: "לא להבין כל שורה. להבין **מה הקוד עושה, איך המידע זורם בו, ואיפה הוא עלול להישבר**. לרוב, 20% מהקוד מכיל 80% מההיגיון החשוב.",
    },

    { type: "h", text: "שיטה: מבחוץ פנימה" },
    {
      type: "list",
      ordered: true,
      items: [
        "**התמונה הגדולה:** README, מבנה התיקיות, קבצי הגדרות (`package.json`, `requirements.txt`, `Dockerfile`). מה הפרויקט, באיזו שפה, אילו ספריות. מספר הספריות והסוג שלהן מספרים הרבה.",
        "**נקודות כניסה:** איפה הקוד מתחיל לרוץ? endpoint של API (`@app.post`), `main`, פונקציה שמופעלת על אירוע, פקודה בטרמינל. משם מתחילים.",
        '**לעקוב אחרי מידע אחד:** קחו בקשה אחת ("משתמש שולח שאלה") ועקבו אחריה: איזו פונקציה מקבלת אותה, מה קורה לה, לאן היא נשלחת, מה חוזר. זה מראה את הארכיטקטורה טוב יותר מכל תרשים.',
        "**לקרוא את הבדיקות:** בדיקות מראות מה הקוד אמור לעשות, עם דוגמאות קונקרטיות. ואם אין בדיקות, זה בעצמו ממצא.",
        "**להריץ:** אין תחליף להרצה. להריץ, להוסיף הדפסה, לראות מה באמת קורה.",
        '**לשאול את הסוכן:** "הסבר את הזרימה מה-endpoint ועד הקריאה למודל", "אילו קבצים שינית ולמה". ואז לבדוק שההסבר תואם לקוד.',
      ],
    },
    {
      type: "callout",
      tone: "tip",
      title: "כשקוראים שינוי (diff)",
      text: "בסקירת עבודה של סוכן, לרוב קוראים **diff**: מה נוסף (ירוק) ומה נמחק (אדום). קודם עוברים על רשימת הקבצים ששונו: האם יש קבצים שלא ציפיתם שישתנו? (קובץ הגדרות, בדיקות שנמחקו, קובץ של מודול אחר). זה הסימן הראשון לסוכן שחרג מהמשימה.",
    },

    { type: "h", text: "מבנים שחוזרים בכל קוד" },
    {
      type: "p",
      text: "לא צריך לדעת לכתוב, אבל צריך לזהות את המבנים האלה מהר. הנה הנפוצים, ב-Python (ובסוגריים, איך זה נראה ב-TypeScript):",
    },
    {
      type: "walkthrough",
      lang: "python",
      code: `from dataclasses import dataclass

@dataclass
class Ticket:
    id: str
    text: str
    urgent: bool = False

def triage(tickets: list[Ticket], limit: int = 10) -> list[str]:
    urgent_ids = [t.id for t in tickets if t.urgent]
    if not urgent_ids:
        return []
    return urgent_ids[:limit]

async def fetch_and_triage(client) -> list[str]:
    try:
        raw = await client.get_tickets()
    except TimeoutError:
        logger.warning("ticket service timed out")
        return []
    return triage([Ticket(**r) for r in raw])`,
      steps: [
        { lines: "1", text: '**import**: מביאים קוד מספרייה או מקובץ אחר. (TS: `import { x } from "..."`)' },
        {
          lines: "3–7",
          text: "**מחלקה (class)** עם `@dataclass`: מבנה נתונים עם שדות וטיפוסים. `urgent: bool = False` = שדה עם ערך ברירת מחדל. (TS: `interface` או `type`). ה-`@` לפני נקרא **decorator**: הוא מוסיף התנהגות למה שמתחתיו, כמו `@app.post` ב-FastAPI.",
        },
        {
          lines: "9",
          text: "**פונקציה** עם **type hints**: מקבלת רשימת Ticket ומספר (עם ברירת מחדל 10), ומחזירה רשימת מחרוזות. הטיפוסים לא נאכפים בזמן ריצה ב-Python, אבל עוזרים לקרוא ולכלים לבדוק. (TS: `function triage(tickets: Ticket[], limit = 10): string[]`)",
        },
        {
          lines: "10",
          text: '**list comprehension**: "תן לי את ה-id של כל t ברשימה, רק אם t דחוף". מבנה מאוד נפוץ, שווה לזהות מיד. (TS: `tickets.filter(t => t.urgent).map(t => t.id)`)',
        },
        { lines: "11–13", text: "**תנאי והחזרה מוקדמת**: אם אין דחופים, מחזירים רשימה ריקה. `[:limit]` = עד 10 הראשונים (slicing)." },
        { lines: "15–17", text: "**async / await**: פונקציה אסינכרונית שממתינה לתשובה משירות אחר בלי לחסום. (TS: אותן מילים בדיוק)" },
        {
          lines: "17–20",
          text: "**try / except**: אם הקריאה נכשלת ב-timeout, רושמים אזהרה ומחזירים רשימה ריקה. שאלה ששווה לשאול בכל try: האם בליעת השגיאה כאן נכונה, או שמישהו צריך לדעת? (TS: `try / catch`)",
        },
        { lines: "21", text: "`Ticket(**r)`: יוצר Ticket ממילון, כשהמפתחות הופכים לשדות. אם במילון חסר שדה חובה או יש שדה מיותר, זה ייכשל." },
      ],
    },

    { type: "h", text: "מה מחפשים בזמן קריאה" },
    {
      type: "table",
      headers: ["שאלה", "למה"],
      rows: [
        ["מה נכנס ומה יוצא מכל פונקציה?", "חתימות (טיפוסים) מספרות את רוב הסיפור"],
        ["מה קורה כשמשהו נכשל?", "try/except שבולע הכל, או בכלל לא מטפל, הם מקור באגים מספר אחד"],
        ["מאיפה מגיעים נתונים חיצוניים, ואיפה הם נבדקים?", "קלט משתמש, תשובת מודל, תוצאת API: כל אלה לא אמינים"],
        ["אילו ערכים קשיחים יש בקוד?", 'מפתחות, כתובות, מספרים "קסומים", שמות מודלים'],
        ["מה רץ בלולאה, וכמה פעמים?", "קריאה למודל בתוך לולאה על 10,000 פריטים = עלות וזמן"],
        ["מה עושה כל ספרייה חיצונית?", "ספרייה לא מוכרת או שם שנשמע מוזר: לבדוק שהיא קיימת ומוכרת"],
      ],
    },
  ],
  takeaways: [
    "המיומנות עברה מכתיבה לקריאה ושיפוט: מי שלא קורא את התוצאה לא יודע אם היא נכונה.",
    "המטרה: מה הקוד עושה, איך המידע זורם, ואיפה הוא עלול להישבר.",
    "שיטה: תמונה גדולה → נקודות כניסה → לעקוב אחרי בקשה אחת → בדיקות → להריץ → לשאול ולאמת.",
    "ב-diff: קודם רשימת הקבצים. קבצים שלא ציפיתם להם = חריגה מהמשימה.",
    "מבנים לזהות: import, class/dataclass, decorator, פונקציה עם טיפוסים, list comprehension, slicing, async/await, try/except.",
    "מחפשים: קלט/פלט, טיפול בשגיאות, קלט לא אמין, ערכים קשיחים, לולאות יקרות, ספריות לא מוכרות.",
  ],
  quiz: [
    {
      topic: "code",
      q: "מה עושה השורה הזו?",
      code: `urgent_ids = [t.id for t in tickets if t.urgent]`,
      options: ["מוחקת פניות דחופות", "יוצרת רשימה של ה-id של כל הפניות הדחופות", "בודקת אם יש פנייה דחופה אחת", "ממיינת לפי דחיפות"],
      answer: 1,
      explain: "list comprehension: לכל t ב-tickets, אם t.urgent, קח את t.id.",
    },
    {
      topic: "code",
      q: "מה יחזיר `triage` אם יש 25 פניות דחופות ו-limit=10?",
      code: `def triage(tickets, limit=10):
    urgent_ids = [t.id for t in tickets if t.urgent]
    if not urgent_ids:
        return []
    return urgent_ids[:limit]`,
      options: ["25 מזהים", "10 המזהים הראשונים", "רשימה ריקה", "שגיאה"],
      answer: 1,
      explain: "`[:limit]` חותך ל-10 הראשונים. שווה לשאול: האם זה בכוונה? מה קורה ל-15 האחרים?",
    },
    {
      topic: "code",
      q: "מה הבעיה האפשרית בקוד הזה?",
      code: `try:
    result = process(order)
except Exception:
    pass`,
      options: ["אין בעיה", "כל שגיאה נבלעת בשקט: אם process נכשל, אף אחד לא יודע, וההמשך עלול לרוץ עם נתונים חסרים", "pass לא חוקי", "צריך finally"],
      answer: 1,
      explain: "בליעת שגיאות היא אחד הדפוסים הנפוצים והמסוכנים בקוד של סוכנים.",
    },
    {
      topic: "code",
      q: 'מה תפקיד ה-@ בשורה `@app.post("/chat")` מעל פונקציה?',
      options: ["הערה", "decorator: מוסיף התנהגות לפונקציה, כאן רושם אותה כ-endpoint שמטפל בבקשות POST ל-/chat", "משתנה", "שגיאת תחביר"],
      answer: 1,
      explain: "Decorators נפוצים מאוד: FastAPI, MCP (`@mcp.tool()`), dataclass ועוד.",
    },
    {
      topic: "code",
      q: "מה יקרה בשורה `Ticket(**r)` אם במילון r חסר השדה `text`, שהוא שדה חובה?",
      code: `@dataclass
class Ticket:
    id: str
    text: str
    urgent: bool = False

Ticket(**{"id": "T1"})`,
      options: ["ייווצר Ticket עם text ריק", "תיזרק שגיאה (TypeError), כי חסר ארגומנט חובה", "text יהיה None", "שום דבר"],
      answer: 1,
      explain: "שדה בלי ברירת מחדל הוא חובה. נתונים חיצוניים שלא נבדקו גורמים לשגיאות כאלה בזמן ריצה.",
    },
    {
      topic: "code",
      q: 'סקרתם diff של סוכן שהתבקש "להוסיף שדה טלפון לטופס ההרשמה". ברשימת הקבצים ששונו יש גם `tests/test_payments.py` (נמחק) ו-`config/production.yaml`. מה זה אומר?',
      options: ["הכל תקין", "הסוכן חרג מהמשימה; צריך להבין למה נמחקה בדיקה ושונתה הגדרת ייצור לפני כל דבר אחר", "זה שיפור", "צריך למזג מהר"],
      answer: 1,
      explain: "קבצים שלא קשורים למשימה, ובמיוחד בדיקות שנמחקו והגדרות ייצור, הם דגל אדום.",
    },
    {
      topic: "code",
      q: "מה המקבילה ב-TypeScript ל-`[t.id for t in tickets if t.urgent]`?",
      options: ["tickets.forEach(t => t.id)", "tickets.filter(t => t.urgent).map(t => t.id)", "tickets.map(t => t.urgent)", "tickets.find(t => t.urgent).id"],
      answer: 1,
      explain: "filter לסינון ו-map להמרה. כדאי לזהות את שתי הצורות.",
    },
    {
      topic: "cost",
      q: "בקוד יש `for doc in all_documents: summary = call_llm(doc)`, ובמאגר 40,000 מסמכים. מה השאלה הראשונה?",
      options: ["איזה מודל", "כמה זה יעלה ויימשך, והאם צריך את כולם, במקביל, או ב-Batch", "איזו שפה", "אין שאלה"],
      answer: 1,
      explain: "קריאה למודל בתוך לולאה גדולה היא המקום שבו עלות וזמן מתפוצצים.",
    },
    {
      topic: "code",
      q: "מה מחזירה הפונקציה הזו עבור הקלט `[3, 8, 1, 9]`?",
      code: `def top_two(nums):
    return sorted(nums, reverse=True)[:2]`,
      options: ["[1, 3]", "[9, 8]", "[3, 8]", "[8, 9]"],
      answer: 1,
      explain: "ממיין מהגדול לקטן (9, 8, 3, 1) ולוקח שניים ראשונים.",
    },
    {
      topic: "code",
      q: "מה הסדר הנכון כשמקבלים פרויקט לא מוכר ממפתח שעזב?",
      options: ["לקרוא כל קובץ מההתחלה", "README ומבנה → נקודות כניסה → לעקוב אחרי בקשה אחת → בדיקות → להריץ", "לשכתב הכל", "להתחיל מהקובץ הארוך ביותר"],
      answer: 1,
      explain: "מבחוץ פנימה, ומבקשה אחת קונקרטית.",
    },
  ],
  practice: [
    {
      id: "predict-triage",
      kind: "predict",
      title: "קריאת קוד: מה יודפס?",
      scenario: "קוד שסוכן AI כתב לתעדוף פניות. קראו והחליטו מה ההדפסה, לפני שמריצים.",
      lang: "python",
      runnable: true,
      code: `from dataclasses import dataclass

@dataclass
class Ticket:
    id: str
    hours_open: int
    vip: bool = False

def priority(t: Ticket) -> int:
    score = t.hours_open
    if t.vip:
        score *= 2
    return score

tickets = [Ticket("A", 5), Ticket("B", 3, vip=True), Ticket("C", 7)]
ordered = sorted(tickets, key=priority, reverse=True)
print([t.id for t in ordered])`,
      question: "מה יודפס?",
      options: ["['C', 'A', 'B']", "['C', 'B', 'A']", "['B', 'C', 'A']", "['A', 'B', 'C']"],
      answer: 1,
      explain: "הציונים: A=5, B=3×2=6 (VIP), C=7. מיון מהגבוה לנמוך: C (7), B (6), A (5).",
    },
    {
      id: "predict-bug",
      kind: "predict",
      title: "קריאת קוד: איפה הבאג?",
      scenario: "פונקציה שאמורה לחשב ממוצע זמן טיפול רק לפניות סגורות. הבדיקה של הסוכן עוברת, אבל המספרים בדוח נראים מוזרים.",
      lang: "python",
      runnable: true,
      code: `def avg_handle_time(tickets):
    closed = [t for t in tickets if t["status"] == "closed"]
    total = sum(t["minutes"] for t in tickets)
    return total / len(closed)

tickets = [
    {"status": "closed", "minutes": 10},
    {"status": "closed", "minutes": 20},
    {"status": "open",   "minutes": 90},
]
print(avg_handle_time(tickets))`,
      question: "מה יודפס, ומה הבאג?",
      options: ["15.0 – אין באג", "60.0 – הסכום נלקח מכל הפניות (כולל הפתוחה) אבל מחולק במספר הסגורות בלבד", "40.0 – ממוצע של כולן", "שגיאה"],
      answer: 1,
      explain:
        "בשורה 3 הסכום על `tickets` במקום על `closed`: (10+20+90)/2 = 60. באג קלאסי של משתנה לא נכון, שלא נראה בבדיקה שבה כל הפניות סגורות. זו הסיבה לקרוא קוד, ולא רק לראות שהבדיקות עוברות.",
    },
    {
      id: "review-explain-flow",
      kind: "review",
      title: "לאמת הסבר של סוכן",
      scenario: "ביקשתם מסוכן קוד להסביר את הזרימה של endpoint. זה הקוד, ומתחתיו ההסבר שלו.",
      artifactLabel: "הקוד וההסבר",
      lang: "python",
      artifact: `@app.post("/answer")
async def answer(req: AskRequest, user=Depends(current_user)):
    chunks = await search(req.question, top_k=5)
    if user.role != "admin":
        chunks = [c for c in chunks if c.public]
    reply = await ask_llm(req.question, chunks)
    await save_log(user.id, req.question, reply)
    return {"reply": reply}

# Agent's explanation:
# "The endpoint authenticates the user, searches only documents the user is
#  allowed to see, asks the model, and returns the answer. Logs are anonymized."`,
      prompt: "באילו נקודות ההסבר של הסוכן לא תואם לקוד? למה זה חשוב?",
      issues: [
        '"searches only documents the user is allowed to see" – לא נכון: החיפוש רץ על הכל, והסינון קורה רק אחרי, על 5 התוצאות. משתמש רגיל עלול לקבל פחות קטעים (אפילו 0) כשהקרובים חסויים.',
        'ההרשאה בינארית (admin או public) – לא "מה שהמשתמש מורשה" לפי מחלקה או קבוצה.',
        '"Logs are anonymized" – לא נכון: `save_log` שומר את מזהה המשתמש, את השאלה ואת התשובה כמו שהן, בלי הסתרה.',
        "הלקח: הסבר של סוכן הוא טענה, לא עובדה. בודקים אותו מול הקוד, במיוחד בהרשאות ובפרטיות.",
      ],
    },
  ],
};
