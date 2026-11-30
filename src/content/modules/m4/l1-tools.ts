import type { Lesson } from "../../types";

export const L1_TOOLS: Lesson = {
  id: "tool-use",
  title: "Tool Use: איך מודל מפעיל פונקציות",
  minutes: 30,
  goal: "להבין את מחזור הקריאה לכלים, לקרוא קוד שמגדיר ומפעיל כלים, ולכתוב תיאורי כלים שהמודל משתמש בהם נכון.",
  blocks: [
    { type: "h", text: "מה הבעיה" },
    {
      type: "p",
      text: "מודל שפה יודע לכתוב טקסט. הוא לא יודע מה הסטטוס של הזמנה 4471, כמה יחידות יש במלאי, או מה מזג האוויר עכשיו, והוא לא יכול לשלוח מייל או לפתוח קריאת שירות. **Tool use** (נקרא גם function calling) נותן לו את היכולת הזו: אתם מגדירים לו פונקציות, והוא מחליט מתי לקרוא להן ועם אילו פרמטרים.",
    },
    {
      type: "callout",
      tone: "key",
      title: "המודל לא מריץ כלום",
      text: 'זה החלק שהכי חשוב להבין: המודל **לא** מפעיל את הפונקציה. הוא רק מחזיר בקשה: "אני רוצה להפעיל את `get_order_status` עם `order_id=4471`". **הקוד שלכם** מריץ את הפונקציה, ושולח את התוצאה בחזרה למודל. לכן לקוד שלכם יש שליטה מלאה: הוא יכול לבדוק הרשאות, לבקש אישור, או לסרב.',
    },

    { type: "h", text: "המחזור" },
    {
      type: "flow",
      steps: [
        "1. שולחים שאלה + הגדרות כלים",
        "2. המודל מחזיר בקשה לכלי (tool_use)",
        "3. הקוד מריץ את הפונקציה",
        "4. שולחים את התוצאה (tool_result)",
        "5. המודל עונה (או מבקש עוד כלי)",
      ],
    },
    {
      type: "walkthrough",
      lang: "python",
      caption: "הגדרת כלי ומחזור אחד מלא, עם ה-SDK של Anthropic. אצל ספקים אחרים המבנה דומה מאוד.",
      code: `tools = [{
    "name": "get_order_status",
    "description": "Get the current status and delivery date of a customer order. "
                   "Use when the customer asks where their order is or when it will arrive.",
    "input_schema": {
        "type": "object",
        "properties": {"order_id": {"type": "string", "description": "Order number, e.g. A-4471"}},
        "required": ["order_id"],
    },
}]

messages = [{"role": "user", "content": "איפה ההזמנה שלי? מספר A-4471"}]
response = client.messages.create(model=MODEL, max_tokens=1000, tools=tools, messages=messages)

if response.stop_reason == "tool_use":
    call = next(b for b in response.content if b.type == "tool_use")
    result = get_order_status(**call.input)          # our code runs it
    messages.append({"role": "assistant", "content": response.content})
    messages.append({"role": "user", "content": [
        {"type": "tool_result", "tool_use_id": call.id, "content": json.dumps(result)},
    ]})
    response = client.messages.create(model=MODEL, max_tokens=1000, tools=tools, messages=messages)

print(response.content[0].text)`,
      steps: [
        {
          lines: "1–10",
          text: "הגדרת כלי: שם, **תיאור** (מתי ולמה להשתמש בו), וסכמת הפרמטרים (JSON Schema). המודל בוחר כלים לפי התיאור, אז הוא חשוב כמו הנחיה.",
        },
        { lines: "12–13", text: "שולחים את השאלה יחד עם רשימת הכלים." },
        {
          lines: "15–16",
          text: "אם `stop_reason` הוא `tool_use`, המודל רוצה כלי. מוצאים בתשובה את הבלוק מסוג `tool_use`: יש בו `name`, `input` (הפרמטרים) ו-`id`.",
        },
        { lines: "17", text: "הקוד שלנו מריץ את הפונקציה האמיתית. כאן המקום לבדוק הרשאות: האם ההזמנה הזו שייכת למשתמש שמדבר איתנו?" },
        {
          lines: "18–21",
          text: "מוסיפים להיסטוריה את בקשת המודל (כתשובת assistant), ואחריה את התוצאה כבלוק `tool_result` עם אותו `id`, כדי שהמודל ידע לאיזו בקשה התשובה שייכת.",
        },
        { lines: "22", text: "קוראים שוב למודל. עכשיו יש לו את המידע, והוא מנסח תשובה למשתמש (או מבקש עוד כלי)." },
      ],
    },

    { type: "h", text: "תיאורי כלים: החלק שקובע הכל" },
    {
      type: "p",
      text: "המודל לא רואה את הקוד של הפונקציה, רק את השם, התיאור והסכמה. אם התיאור עמום, המודל יקרא לכלי הלא נכון, יקרא בלי צורך, או לא יקרא כשצריך. תיאור טוב עונה על: **מה הכלי עושה, מתי להשתמש בו (ומתי לא), מה כל פרמטר, ומה הוא מחזיר.**",
    },
    {
      type: "table",
      headers: ["תיאור חלש", "תיאור טוב"],
      rows: [
        [
          '"Search"',
          '"Search the internal help-center articles by keywords. Use for how-to questions about the product. Do not use for questions about a specific customer\'s account; use get_account for that."',
        ],
        [
          '"date: the date"',
          "\"date: ISO format YYYY-MM-DD, in Israel time. If the user says 'tomorrow', compute it from today's date in the system prompt.\"",
        ],
        [
          '"Refund"',
          '"Issue a refund for an order. Only after the customer explicitly asked for a refund AND get_order_status shows the order was cancelled or not delivered. Amount must not exceed the order total."',
        ],
      ],
    },
    {
      type: "callout",
      tone: "tip",
      title: "עוד כמה כללים",
      text: "שמות ברורים ומובחנים (`search_help_articles` ולא `search`); מעט כלים עם תחומי אחריות ברורים, לא עשרות שחופפים; פרמטרים עם ערכים סגורים (enum) כשאפשר; ו-`strict` (אם הספק תומך) כדי שהפרמטרים יתאימו לסכמה בדיוק.",
    },

    { type: "h", text: "כשהכלי נכשל" },
    {
      type: "p",
      text: "כלים נכשלים: הזמנה לא קיימת, השירות לא זמין, פרמטר לא תקין. לא זורקים חריגה שמפילה את כל השיחה, אלא מחזירים למודל `tool_result` עם הודעת שגיאה ברורה (ובחלק מהספקים מסמנים אותה כשגיאה). כך המודל יכול להגיב בצורה הגיונית: לבקש מהמשתמש לבדוק את מספר ההזמנה, או לנסות כלי אחר.",
    },
    {
      type: "code",
      lang: "python",
      code: `try:
    result = get_order_status(**call.input)
    content, is_error = json.dumps(result), False
except OrderNotFound:
    content, is_error = "No order with this number. Ask the customer to check it.", True

messages.append({"role": "user", "content": [
    {"type": "tool_result", "tool_use_id": call.id, "content": content, "is_error": is_error},
]})`,
    },

    { type: "h", text: "כמה כלים בבת אחת" },
    {
      type: "p",
      text: "מודל יכול לבקש כמה כלים באותה תשובה (**parallel tool calls**): למשל לבדוק גם את סטטוס ההזמנה וגם את פרטי הלקוח. הקוד מריץ את כולם (אפשר במקביל), ומחזיר את **כל** התוצאות יחד, בהודעה אחת. אם מחזירים תוצאה רק לאחת מהבקשות, הקריאה הבאה תיכשל.",
    },
  ],
  takeaways: [
    "Tool use: אתם מגדירים פונקציות; המודל מחליט מתי לקרוא להן ועם אילו פרמטרים.",
    "המודל לא מריץ כלום. הקוד שלכם מריץ, ולכן הוא המקום לבדוק הרשאות, לבקש אישור או לסרב.",
    "המחזור: שאלה + כלים → tool_use → הקוד מריץ → tool_result עם אותו id → תשובה או עוד כלי.",
    "התיאור הוא מה שהמודל רואה: מה הכלי עושה, מתי (ומתי לא), פרמטרים ומה חוזר.",
    "כשכלי נכשל מחזירים שגיאה ברורה כתוצאה, לא מפילים את השיחה. בקריאות מקבילות מחזירים את כל התוצאות יחד.",
  ],
  quiz: [
    {
      topic: "concepts",
      q: 'מי מריץ את הפונקציה כשמודל "קורא לכלי"?',
      options: ["המודל, בשרת של הספק", "הקוד של המפתח, אחרי שהמודל מבקש", "המשתמש", "ה-SDK אוטומטית בלי קוד"],
      answer: 1,
      explain: "המודל רק מבקש. הקוד מריץ, ולכן יכול לבדוק הרשאות ולבקש אישור לפני.",
    },
    {
      topic: "code",
      q: "מה הסימן שהמודל רוצה להשתמש בכלי?",
      options: ['התשובה מתחילה ב-"TOOL:"', "`stop_reason` הוא `tool_use`, ובתשובה יש בלוק מסוג `tool_use`", "שגיאה 400", "התשובה ריקה"],
      answer: 1,
      explain: "זה מבנה מובנה, לא טקסט. הקוד בודק את סיבת העצירה ואת סוג הבלוק.",
    },
    {
      topic: "code",
      q: "למה ה-tool_result חייב לכלול את tool_use_id?",
      options: ["לאבטחה", "כדי שהמודל ידע לאיזו בקשה התוצאה שייכת, במיוחד כשיש כמה קריאות", "כי זה מאיץ", "זה לא חובה"],
      answer: 1,
      explain: "ה-id מקשר בין הבקשה לתשובה. בלעדיו, או עם id שגוי, הקריאה נכשלת.",
    },
    {
      topic: "llm",
      q: "המודל קורא לכלי `search` גם כשהמשתמש שואל על החשבון האישי שלו, במקום לכלי `get_account`. מה הצעד הראשון?",
      options: ["להחליף מודל", "לשפר את התיאורים: מתי להשתמש בכל כלי ומתי לא, ושמות מובחנים", "להוסיף עוד כלים", "להעלות temperature"],
      answer: 1,
      explain: 'המודל בוחר לפי מה שהוא רואה. תיאור שאומר "לא לשאלות על חשבון אישי; השתמש ב-get_account" פותר את רוב המקרים.',
    },
    {
      topic: "llm",
      q: 'מה חסר בתיאור הכלי: `"refund": "Issue a refund"`?',
      options: ["שום דבר", "מתי מותר להשתמש בו (תנאים), מה הפרמטרים, ומגבלות כמו סכום מקסימלי", "אימוג'י", "שם ארוך יותר"],
      answer: 1,
      explain: "כלי עם השפעה כספית צריך תנאים מפורשים. וחשוב מזה: לאכוף אותם גם בקוד, לא רק בתיאור.",
    },
    {
      topic: "security",
      q: 'התיאור של כלי ההחזר אומר "לא יותר מסכום ההזמנה". זה מספיק?',
      options: ["כן", "לא: הקוד שמריץ את הכלי חייב לאכוף את המגבלה ואת ההרשאות, כי המודל עלול לטעות או להיות מושפע", "רק אם המודל חזק", "רק בעברית"],
      answer: 1,
      explain: "התיאור מנחה; הקוד אוכף. כל פעולה רגישה נבדקת בקוד, ולעיתים דורשת אישור אדם.",
    },
    {
      topic: "code",
      q: "הכלי זרק חריגה כי ההזמנה לא קיימת, והשיחה כולה קרסה. מה הדרך הנכונה?",
      options: [
        "להתעלם",
        "לתפוס את השגיאה ולהחזיר למודל tool_result עם הודעה ברורה (ולסמן כשגיאה), כדי שיוכל להגיב",
        "לנסות שוב 10 פעמים",
        "להחזיר תוצאה ריקה בלי הסבר",
      ],
      answer: 1,
      explain: "המודל יכול להתמודד עם שגיאה אם הוא יודע מה קרה: לבקש מספר אחר, או להסביר ללקוח.",
    },
    {
      topic: "code",
      q: "המודל ביקש שני כלים באותה תשובה. הקוד הריץ את שניהם, אבל החזיר רק את התוצאה של הראשון. מה יקרה?",
      options: ["המודל ינחש את השנייה", "הקריאה הבאה תיכשל, כי כל בקשת כלי צריכה תוצאה", "זה בסדר", "המודל יריץ בעצמו"],
      answer: 1,
      explain: "מחזירים את כל התוצאות, יחד, בהודעה אחת.",
    },
    {
      topic: "architecture",
      q: "למה עדיף 6 כלים ממוקדים על פני 40 כלים חופפים?",
      options: ["כי ה-API מגביל ל-6", "פחות טוקנים בכל קריאה, פחות בלבול בבחירה, וקל יותר לבדוק", "כי זה מהיר יותר לכתוב", "אין הבדל"],
      answer: 1,
      explain: "כל הגדרת כלי נכנסת להקשר. כלים חופפים גורמים לבחירות שגויות.",
    },
  ],
  practice: [
    {
      id: "predict-tool-cycle",
      kind: "predict",
      title: "קריאת קוד: מה יוחזר למודל?",
      scenario: "סימולציה של המחזור, בלי מודל אמיתי. `model_reply` מייצג את מה שהמודל החזיר.",
      lang: "python",
      runnable: true,
      code: `import json

ORDERS = {"A-4471": {"status": "shipped", "eta": "2026-12-03"}}

def get_order_status(order_id):
    if order_id not in ORDERS:
        raise KeyError(order_id)
    return ORDERS[order_id]

model_reply = [{"type": "tool_use", "id": "t1", "name": "get_order_status", "input": {"order_id": "A-9999"}}]

results = []
for block in model_reply:
    if block["type"] == "tool_use":
        try:
            content, is_error = json.dumps(get_order_status(**block["input"])), False
        except KeyError:
            content, is_error = "Order not found. Ask the customer to check the number.", True
        results.append({"tool_use_id": block["id"], "is_error": is_error, "content": content})

print(results)`,
      question: "מה יודפס?",
      options: [
        "תוצאה עם status=shipped",
        "[{'tool_use_id': 't1', 'is_error': True, 'content': 'Order not found. Ask the customer to check the number.'}]",
        "שגיאת KeyError והתוכנית קורסת",
        "רשימה ריקה",
      ],
      answer: 1,
      explain:
        "A-9999 לא קיימת, ולכן נזרק KeyError, אבל הוא נתפס, והמודל יקבל תוצאה עם שגיאה ברורה ועם אותו id. כך הוא יכול לבקש מהלקוח לבדוק את המספר, במקום שהשיחה תקרוס.",
    },
    {
      id: "review-tool-defs",
      kind: "review",
      title: "Code review: הגדרות כלים",
      scenario: "סוכן קוד הגדיר כלים לבוט שירות של חברת ביטוח. זה מה שהוא כתב.",
      artifactLabel: "הגדרות הכלים",
      lang: "python",
      artifact: `tools = [
    {"name": "search", "description": "search",
     "input_schema": {"type": "object", "properties": {"q": {"type": "string"}}}},
    {"name": "search2", "description": "search policies",
     "input_schema": {"type": "object", "properties": {"q": {"type": "string"}}}},
    {"name": "update", "description": "Update customer data",
     "input_schema": {"type": "object", "properties": {"data": {"type": "object"}}}},
    {"name": "pay", "description": "Pay a claim to the customer",
     "input_schema": {"type": "object", "properties": {"amount": {"type": "number"},
                                                       "customer": {"type": "string"}}}},
]

def run_tool(name, args):
    return TOOLS[name](**args)   # no other checks`,
      prompt: "מה הבעיות בהגדרות ובהרצה? מה הייתם מבקשים לשנות?",
      issues: [
        'תיאורים חסרי משמעות ("search", "search policies") ושמות חופפים (search / search2): המודל לא ידע מה ההבדל ומתי להשתמש בכל אחד.',
        "`update` מקבל אובייקט `data` כללי: המודל יכול לשנות כל שדה. צריך כלים ממוקדים עם שדות מוגדרים ומוגבלים.",
        "`pay` הוא פעולה כספית בלי תנאים בתיאור, בלי שדות חובה (`required`), ובלי מגבלה על סכום.",
        "`run_tool` מריץ בלי בדיקות: אין אימות שהלקוח הוא המשתמש המחובר, אין מגבלות, ואין אישור אנושי לתשלום.",
        "אין טיפול בשגיאות (שם כלי לא קיים, פרמטרים לא תקינים) – חריגה תפיל את השיחה.",
      ],
    },
    {
      id: "design-tool-desc",
      kind: "design",
      title: "לכתוב הגדרת כלי",
      scenario:
        "בוט של מרפאה צריך כלי שקובע תור לרופא. במערכת יש: מזהה מטופל, סוג רופא (משפחה, ילדים, נשים, עור), תאריך ושעה מועדפים, וסניף (3 סניפים). אסור לקבוע תור בלי שהמטופל אישר את המועד המדויק.",
      prompt: "כתבו את הגדרת הכלי (שם, תיאור, סכמת פרמטרים), והסבירו מה הקוד שמריץ את הכלי צריך לבדוק.",
      rubric: [
        "שם ברור (למשל book_appointment) ותיאור שמסביר מתי להשתמש ומתי לא",
        "התנאי המפורש: רק אחרי שהמטופל אישר מועד מדויק (ורצוי כלי נפרד לחיפוש מועדים פנויים)",
        "סכמה עם enum לסוג רופא ולסניף, פורמט תאריך-שעה מוגדר, ושדות חובה",
        "מזהה מטופל לא מגיע מהמודל אלא מהזהות של המשתמש המחובר",
        "בדיקות בקוד: המועד פנוי, המשתמש מורשה, ואישור לפני ביצוע",
      ],
      sample: `{
  "name": "book_appointment",
  "description": "Book a doctor appointment for the logged-in patient. Use only after you showed the patient a specific free slot (from find_free_slots) and the patient explicitly confirmed that exact date, time and branch. Do not use to check availability.",
  "input_schema": {
    "type": "object",
    "properties": {
      "doctor_type": {"type": "string", "enum": ["family", "pediatrics", "gynecology", "dermatology"]},
      "branch": {"type": "string", "enum": ["north", "center", "south"]},
      "slot_start": {"type": "string", "description": "ISO 8601 date-time in Israel time, exactly as returned by find_free_slots"}
    },
    "required": ["doctor_type", "branch", "slot_start"]
  }
}

בקוד: מזהה המטופל נלקח מהסשן של המשתמש המחובר, לא מהמודל (כדי שלא יוכל לקבוע תור לאדם אחר). לפני ביצוע: בודקים שהמועד עדיין פנוי ושהוא בדיוק אחד מהמועדים שהוצגו; מחזירים שגיאה ברורה אם לא. ובממשק: כפתור "אישור" למטופל לפני הקביעה בפועל.`,
    },
  ],
};
