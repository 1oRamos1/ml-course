import type { Lesson } from "../../types";

export const L5_STRUCTURED: Lesson = {
  id: "structured-output",
  title: "פלט מובנה, סכמות ו-ולידציה",
  minutes: 30,
  goal: "להבין איך מקבלים ממודל נתונים שקוד יכול לסמוך עליהם, לתכנן סכמה טובה, ולזהות קוד שמפרסר פלט בצורה שבירה.",
  blocks: [
    { type: "h", text: "הבעיה" },
    {
      type: "p",
      text: 'כשאדם קורא את התשובה, טקסט חופשי מצוין. אבל ברוב המערכות העסקיות **קוד** קורא את התשובה: מעביר פנייה למחלקה, שומר שדות במסד נתונים, מפעיל תהליך. קוד צריך מבנה קבוע: שדה `category` עם אחד מארבעה ערכים, שדה `urgency` עם מספר בין 1 ל-3. אם המודל מחזיר פעם "קטגוריה: חיוב" ופעם "נראה לי שזה עניין של חיוב", הקוד נשבר. ובמערכת שמטפלת באלפי בקשות ביום, "כמעט תמיד עובד" אומר עשרות כשלים ביום.',
    },

    { type: "h", text: "ארבע גישות, מהשבירה לחזקה" },
    {
      type: "table",
      headers: ["גישה", "איך", "הבעיה"],
      rows: [
        ["לבקש יפה", '"החזר JSON בלבד" בהנחיה', "ברוב המקרים עובד, אבל לפעמים מגיע טקסט לפני ה-JSON, שדה חסר, או ערך לא צפוי"],
        ["לחלץ עם regex", "קוד שמחפש בתשובה משהו שנראה כמו JSON", "שביר מאוד, ונשבר בשקט במקרי קצה"],
        ["JSON mode", "הספק מבטיח JSON תקין תחבירית", "JSON תקין, אבל לא בהכרח עם השדות והערכים שהגדרתם"],
        ["Structured Outputs", "מגדירים סכמה (JSON Schema), והספק אוכף שהפלט תואם לה", "הגישה הנכונה. עדיין מוסיפים ולידציה עסקית בצד שלכם"],
      ],
    },
    {
      type: "p",
      text: 'ב-**Structured Outputs** הספק אוכף את הסכמה בזמן היצירה (constrained decoding): בכל צעד, המודל יכול לבחור רק טוקנים שמשאירים את הפלט תואם לסכמה. התוצאה: הפלט תמיד מתפרסר ותמיד תואם למבנה. הספקים הגדולים (Anthropic, OpenAI, Google) תומכים בזה. דרך נוספת שקשורה לזה היא **strict tool use**: מגדירים "כלי" עם סכמה, והמודל ממלא את הפרמטרים שלו בדיוק לפי הסכמה.',
    },

    { type: "h", text: "Pydantic: סכמה בקוד Python" },
    {
      type: "p",
      text: "ב-Python מגדירים את הסכמה בדרך כלל עם **Pydantic**, ספרייה שמתארת מבנה נתונים ובודקת אותו. ה-SDK הופך את המחלקה לסכמה ושולח אותה לספק, ואז ממיר את התשובה בחזרה לאובייקט.",
    },
    {
      type: "walkthrough",
      lang: "python",
      code: `from typing import Literal
from pydantic import BaseModel, Field

class Ticket(BaseModel):
    category: Literal["billing", "technical", "plan_change", "other"]
    urgency: int = Field(ge=1, le=3, description="3 = no service or double charge")
    summary: str = Field(description="One sentence in Hebrew for the agent")
    order_id: str | None = Field(default=None, description="Only if it appears in the message")

response = client.messages.parse(
    model="claude-opus-5-5",
    max_tokens=1000,
    system=CLASSIFIER_PROMPT,
    messages=[{"role": "user", "content": f"<message>\\n{ticket_text}\\n</message>"}],
    output_format=Ticket,
)
ticket = response.parsed_output
route_to_team(ticket.category, priority=ticket.urgency)`,
      steps: [
        { lines: "5", text: "`Literal`: השדה יכול להיות רק אחד מארבעה ערכים. כל ערך אחר נחסם. זה מה שמאפשר לקוד הניתוב לסמוך עליו." },
        { lines: "6", text: "`Field(ge=1, le=3)`: מספר שלם בין 1 ל-3. ה-`description` נשלח למודל כחלק מהסכמה, ומסביר לו מה כל ערך אומר." },
        { lines: "8", text: '`str | None`: שדה אופציונלי. ההגדרה "רק אם מופיע" חשובה: בלי זה, המודל עלול להמציא מספר הזמנה כדי למלא את השדה.' },
        { lines: "10–16", text: "במקום `create` משתמשים ב-`parse`, ומעבירים את המחלקה. ה-SDK ממיר אותה לסכמה, והספק אוכף אותה." },
        { lines: "17–18", text: "`parsed_output` הוא כבר אובייקט `Ticket` תקין. אין צורך לחפש JSON בטקסט." },
      ],
    },

    { type: "h", text: "איך מתכננים סכמה טובה" },
    {
      type: "list",
      items: [
        "**ערכים סגורים כשאפשר:** `Literal` / enum לקטגוריות, סטטוסים, כן/לא. טקסט חופשי רק כשבאמת צריך טקסט.",
        "**שדות אופציונליים למידע שאולי לא קיים**, עם הוראה מפורשת להשאיר ריק. שדה חובה מעודד המצאה.",
        "**תיאור לכל שדה** שאינו מובן מאליו. התיאור הוא חלק מההנחיה.",
        '**ערך "לא ידוע" או "אחר"** בקטגוריות, כדי שלמודל יהיה לאן לברוח במקום לנחש.',
        "**שדה הסבר קצר** (reason) כשרוצים להבין החלטות, לדיבאג ולבקרה.",
        "**לא יותר מדי שדות בקריאה אחת.** סכמה של 40 שדות מורכבים עדיף לפצל.",
      ],
    },
    {
      type: "callout",
      tone: "warn",
      title: "סכמה תקינה ≠ תשובה נכונה",
      text: 'Structured outputs מבטיח שהמבנה תקין, לא שהתוכן נכון. המודל יכול להחזיר `category: "billing"` לפנייה טכנית, או סכום שגוי שעדיין מספר תקין. את הנכונות בודקים בשתי שכבות: **ולידציה עסקית** בקוד (סכום + מע"מ = סה"כ? תאריך לא בעתיד?) ו-**evals** על סט דוגמאות (מודול 5).',
    },

    { type: "h", text: "מקרי קצה שחייבים לטפל בהם" },
    {
      type: "table",
      headers: ["מקרה", "מה קורה", "טיפול"],
      rows: [
        ["המודל סירב", "סיבת עצירה של סירוב; אין פלט תקין", "לבדוק את סיבת העצירה ולנתב לטיפול אנושי"],
        ["התשובה נקטעה", "הגיעה לתקרת הטוקנים באמצע ה-JSON", "תקרה מספקת; לבדוק את סיבת העצירה"],
        ["ולידציה עסקית נכשלה", "המבנה תקין אבל הערכים לא הגיוניים", "ניסיון חוזר עם הסבר מה שגוי, או העברה לבדיקה"],
        ["קלט לא מתאים", "מייל ספאם, טקסט ריק, שפה אחרת", "קטגוריה ייעודית ב-enum, או בדיקה לפני הקריאה"],
      ],
    },
    {
      type: "callout",
      tone: "tip",
      title: "גם כאן סוכנים טועים",
      text: 'API של ספקים משתנה. שיטות כמו "prefill" (למלא מראש את תחילת התשובה של המודל ב-"{" כדי לכפות JSON) עבדו בעבר והוסרו במודלים חדשים. פרמטרים מסוימים קיבלו שמות חדשים. כשסוכן קוד משתמש בטריק כזה, בודקים בתיעוד העדכני אם הוא עדיין נתמך, ומעדיפים את תכונת ה-structured outputs הרשמית.',
    },
  ],
  takeaways: [
    "כשקוד קורא את התשובה, צריך מבנה קבוע ומובטח.",
    '"תחזיר JSON" ו-regex שבירים. Structured Outputs אוכף סכמה בצד הספק.',
    "ב-Python מגדירים סכמה עם Pydantic: ערכים סגורים, גבולות למספרים, שדות אופציונליים ותיאורים.",
    'שדה חובה למידע שאולי חסר מעודד המצאה. נותנים אפשרות "לא ידוע".',
    "מבנה תקין לא אומר תוכן נכון: ולידציה עסקית בקוד, ו-evals.",
    "מטפלים בסירוב, קיטוע, ולידציה שנכשלה וקלט לא מתאים.",
  ],
  quiz: [
    {
      topic: "llm",
      q: 'למה "תחזיר JSON" בהנחיה לא מספיק במערכת ייצור?',
      options: ["כי מודלים לא יודעים JSON", "כי לפעמים הפלט לא יתאים בדיוק למבנה, והקוד יישבר", "כי זה יקר", "זה מספיק לגמרי"],
      answer: 1,
      explain: 'ברוב המקרים זה עובד, ובמערכת שמטפלת באלפי פניות "רוב המקרים" אומר עשרות כשלים ביום.',
    },
    {
      topic: "concepts",
      q: "מה ההבדל בין JSON mode ל-Structured Outputs?",
      options: [
        "אין הבדל",
        "JSON mode מבטיח JSON תקין; Structured Outputs מבטיח גם שהוא תואם לסכמה שהגדרתם",
        "Structured Outputs איטי יותר",
        "JSON mode עובד רק באנגלית",
      ],
      answer: 1,
      explain: "JSON תקין יכול עדיין להיות עם שדות לא נכונים. סכמה אוכפת שדות, טיפוסים וערכים.",
    },
    {
      topic: "code",
      q: 'מה `Literal["billing", "technical", "plan_change", "other"]` עושה בסכמה?',
      options: ["מתרגם את הקטגוריות", "מגביל את השדה לאחד מארבעת הערכים בלבד", "ממיין את הקטגוריות", "הופך את השדה לאופציונלי"],
      answer: 1,
      explain: "כל ערך אחר ייחשב לא תקין. כך הקוד שמנתב את הפנייה יודע שיקבל רק ערך שהוא מכיר.",
    },
    {
      topic: "llm",
      q: "המערכת משתמשת ב-structured outputs, ובכל זאת פנייה טכנית נותבה לחיוב. איך זה אפשרי?",
      options: ["הסכמה לא עבדה", "הסכמה מבטיחה מבנה תקין, לא סיווג נכון", "זה לא אפשרי", "צריך regex"],
      answer: 1,
      explain: '"billing" הוא ערך תקין לפי הסכמה. נכונות הסיווג נמדדת בנפרד.',
    },
    {
      topic: "llm",
      q: "בסכמה, `order_id: str` הוא שדה חובה. בהרבה מיילים אין מספר הזמנה. מה הסיכון?",
      options: ["אין סיכון", "המודל עלול להמציא מספר הזמנה כדי למלא את השדה", "הקריאה תיכשל", "המודל יחזיר מספר ריק"],
      answer: 1,
      explain: "שדה חובה מאלץ את המודל לכתוב משהו. הופכים אותו לאופציונלי עם הוראה להשאיר ריק אם לא מופיע.",
    },
    {
      topic: "llm",
      q: "מה התפקיד של `description` על שדה בסכמה?",
      options: ["הוא רק לתיעוד הקוד", "הוא נשלח למודל ומסביר לו מה לשים בשדה, כלומר הוא חלק מההנחיה", "הוא מאיץ את הקריאה", "הוא חובה"],
      answer: 1,
      explain: "הסכמה, כולל התיאורים, היא חלק ממה שהמודל רואה. תיאור טוב = שדה שמתמלא נכון.",
    },
    {
      topic: "architecture",
      q: 'מחלצים מחשבונית סכום לפני מע"מ, מע"מ וסה"כ. איזו בדיקה הכי חשובה אחרי החילוץ?',
      options: ["שהשדות הם מספרים", 'ולידציה עסקית: לפני מע"מ + מע"מ = סה"כ, ושיעור המע"מ הגיוני', "שהתשובה בעברית", "אין צורך, יש סכמה"],
      answer: 1,
      explain: "הסכמה כבר מבטיחה שהם מספרים. מה שהיא לא מבטיחה הוא שהם נכונים ועקביים.",
    },
    {
      topic: "code",
      q: "מה עלול להשתבש כאן?",
      code: `response = client.messages.parse(model=MODEL, max_tokens=4000,
    messages=msgs, output_format=Ticket)
save(response.parsed_output.category)`,
      options: ["אין בעיה", "אם המודל סירב או שהתשובה נקטעה, `parsed_output` עלול להיות ריק והשורה האחרונה תיכשל", "max_tokens גבוה מדי", "parse לא קיים"],
      answer: 1,
      explain: "בודקים את סיבת העצירה ואת קיום הפלט לפני שמשתמשים בו.",
    },
    {
      topic: "code",
      q: 'סוכן קוד כתב: `messages=[..., {"role": "assistant", "content": "{"}]` כדי לכפות JSON. במודל חדש מתקבלת שגיאה 400. למה?',
      options: ["JSON לא תקין", "Prefill של תשובת המודל הוסר במודלים חדשים; משתמשים ב-structured outputs", "חסר מפתח", "המודל עמוס"],
      answer: 1,
      explain: "זו טכניקה ישנה שהוסרה. התחליף הרשמי הוא structured outputs.",
    },
  ],
  practice: [
    {
      id: "review-parsing",
      kind: "review",
      title: "Code review: חילוץ נתונים מחשבוניות",
      scenario: "סוכן קוד כתב פונקציה שמחלצת מטקסט של חשבונית את שם הספק, הסכום והתאריך, ושומרת אותם במערכת הנהלת החשבונות.",
      artifactLabel: "הקוד שהסוכן כתב",
      lang: "python",
      artifact: `import json, re

def extract_invoice(text: str) -> dict:
    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=300,
        messages=[{"role": "user", "content":
            f"Extract vendor, amount and date from this invoice as JSON:\\n{text}"}],
    )
    raw = response.content[0].text
    match = re.search(r"\\{.*\\}", raw, re.DOTALL)
    data = json.loads(match.group())
    save_to_accounting(data["vendor"], float(data["amount"]), data["date"])
    return data`,
      prompt: "מה עלול להשתבש כאן, ומה הייתם מבקשים לשנות?",
      issues: [
        "חילוץ JSON עם regex שביר: אם אין התאמה, `match` הוא None והקוד קורס; אם יש כמה סוגריים, נתפס טקסט שגוי.",
        'אין סכמה: שמות השדות, הפורמט של הסכום ("₪1,200"?) ושל התאריך לא מוגדרים, ו-`float` עלול להיכשל או לשמור ערך שגוי.',
        "צריך להשתמש ב-structured outputs עם סכמה (Pydantic) במקום regex.",
        "הנתונים נשמרים ישר למערכת הנהלת חשבונות בלי ולידציה עסקית או בדיקה אנושית. בכסף כדאי לבדוק ערכים חריגים ולאשר.",
        "לא בודקים סיבת עצירה (קיטוע או סירוב), והטקסט של החשבונית נכנס להנחיה בלי הפרדה בתגיות.",
      ],
    },
    {
      id: "predict-schema",
      kind: "predict",
      title: "מה יעבור ולידציה?",
      scenario: "זו הסכמה של פלט שמגיע ממודל, ומתחתיה שלוש תשובות שהגיעו. (כאן בלי structured outputs, כדי לראות מה Pydantic תופס.)",
      lang: "python",
      code: `class Ticket(BaseModel):
    category: Literal["billing", "technical", "other"]
    urgency: int = Field(ge=1, le=3)

a = {"category": "billing", "urgency": 2}
b = {"category": "Billing", "urgency": 2}
c = {"category": "technical", "urgency": 5}

for d in (a, b, c):
    Ticket.model_validate(d)   # raises ValidationError if invalid`,
      question: "אילו מהתשובות יעברו ולידציה?",
      options: ["כולן", "רק a", "a ו-b", "a ו-c"],
      answer: 1,
      explain:
        'b נכשלת כי "Billing" עם B גדולה אינו אחד הערכים המותרים. c נכשלת כי 5 גדול מהמקסימום 3. אלה בדיוק הטעויות הקטנות שמודל עושה, וזה למה יש ולידציה.',
    },
    {
      id: "design-schema",
      kind: "design",
      title: "לתכנן סכמה",
      scenario:
        "חברת ביטוח רוצה לחלץ מכל מייל של תביעת רכב: סוג האירוע (תאונה, גניבה, נזק טבע, שבר שמשה, אחר), תאריך האירוע, מספר רכב, האם היו נפגעים, האם יש צד ג', ותיאור קצר. הרבה מיילים לא מכילים את כל המידע.",
      prompt:
        "כתבו את הסכמה (Pydantic, JSON Schema או טבלה: שם שדה, טיפוס, חובה/אופציונלי, ערכים אפשריים, תיאור). הסבירו שתי החלטות תכנון, ואיזו ולידציה עסקית תוסיפו בקוד.",
      rubric: [
        'סוג אירוע כ-enum כולל "אחר"',
        'שדות שעשויים לחסור (תאריך, מספר רכב, נפגעים, צד ג\') מוגדרים אופציונליים או עם ערך "לא ידוע", כדי לא לעודד המצאה',
        "נפגעים / צד ג' כשלושה מצבים (כן / לא / לא צוין) ולא בוליאני בלבד",
        "תיאורים לשדות שמסבירים למודל מה לשים",
        "ולידציה עסקית: תאריך לא בעתיד, פורמט מספר רכב ישראלי, וניתוב לבדיקה כשיש נפגעים",
      ],
      sample: `class Claim(BaseModel):
    event_type: Literal["accident", "theft", "natural_damage", "glass", "other"]
    event_date: date | None = Field(None, description="Only if stated; never guess")
    plate_number: str | None = Field(None, description="Israeli plate as written, digits only")
    injuries: Literal["yes", "no", "not_mentioned"]
    third_party: Literal["yes", "no", "not_mentioned"]
    summary: str = Field(description="One sentence in Hebrew")

החלטות: (1) נפגעים וצד ג' עם "not_mentioned", כי בוליאני היה מאלץ את המודל לנחש "לא" כשאין מידע, וזה מסוכן בדיוק במקרים החשובים. (2) תאריך ומספר רכב אופציונליים עם הוראה מפורשת לא לנחש.
ולידציה בקוד: תאריך לא בעתיד ולא לפני יותר משנה; מספר רכב בן 7–8 ספרות; injuries="yes" → ניתוב מיידי לנציג אנושי.`,
    },
  ],
};
