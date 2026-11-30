import type { Lesson } from "../../types";

export const L4_MCP: Lesson = {
  id: "mcp-a2a-skills",
  title: "MCP, A2A ו-Agent Skills: לחבר סוכנים לעולם",
  minutes: 30,
  goal: "להבין מה MCP פותר ואיך הוא בנוי, לקרוא שרת MCP פשוט, ולהכיר את A2A ו-Agent Skills ומתי כל אחד עולה.",
  blocks: [
    { type: "h", text: "הבעיה: כל אחד מחבר כלים אחרת" },
    {
      type: "p",
      text: "בלי תקן, כל אפליקציית AI מחברת כלים בדרך משלה: הגדרות בפורמט אחר, קוד חיבור אחר לכל מערכת. מי שרוצה לחבר את Jira לשלושה עוזרי AI שונים כותב שלוש אינטגרציות. **MCP** (Model Context Protocol) הוא תקן פתוח שפותר את זה: כותבים **שרת MCP** אחד ל-Jira, וכל אפליקציה שתומכת ב-MCP (Claude, ChatGPT, Cursor, VS Code, סוכנים שבניתם) יכולה להשתמש בו.",
    },
    {
      type: "callout",
      tone: "analogy",
      text: 'כמו USB: לפניו, לכל מדפסת ועכבר היה חיבור משלו. אחריו, כל התקן עובד עם כל מחשב. MCP הוא "USB לכלים של AI".',
    },
    {
      type: "p",
      text: "MCP פותח במקור על ידי Anthropic, ונתרם לארגון ניטרלי תחת Linux Foundation (Agentic AI Foundation). זה טיעון חשוב מול לקוחות: זה תקן של התעשייה, לא נעילה לספק אחד.",
    },

    { type: "h", text: "איך זה בנוי" },
    {
      type: "table",
      headers: ["רכיב", "מה הוא", "דוגמה"],
      rows: [
        ["Host", "האפליקציה שהמשתמש עובד בה", "Claude Desktop, VS Code, סוכן שבניתם"],
        ["Client", "החלק בתוך ה-host שמדבר עם שרת MCP", "חיבור אחד לכל שרת"],
        ["Server", "תוכנה שחושפת יכולות של מערכת מסוימת", "שרת MCP של GitHub, של Postgres, של מערכת ההזמנות שלכם"],
      ],
    },
    {
      type: "p",
      text: "שרת MCP חושף שלושה סוגי יכולות:",
    },
    {
      type: "table",
      headers: ["סוג", "מי מפעיל", "מה זה", "דוגמה"],
      rows: [
        ["Tools", "המודל מחליט", "פעולות (בדיוק כמו tool use)", "`create_ticket`, `search_orders`"],
        ["Resources", "האפליקציה / המשתמש בוחרים", "מידע לקריאה שמצורף להקשר", "תוכן קובץ, סכמת טבלה, מסמך"],
        ["Prompts", "המשתמש בוחר", "תבניות מוכנות להנחיות", '"סכם את ה-PR הזה", "נתח את הדוח"'],
      ],
    },
    {
      type: "p",
      text: "**תעבורה (transport):** שרת מקומי רץ על המחשב של המשתמש ומדבר דרך stdio (קלט/פלט של תהליך); שרת מרוחק רץ בשרת ומדבר דרך HTTP, בדרך כלל עם אימות (OAuth). לארגונים, שרתים מרוחקים עם ניהול הרשאות הם הדרך המקובלת.",
    },

    { type: "h", text: "קריאת קוד: שרת MCP ב-Python" },
    {
      type: "walkthrough",
      lang: "python",
      caption: "שרת MCP קטן עם ה-SDK הרשמי של MCP ל-Python. זה כל מה שצריך כדי שכל host תואם יוכל להשתמש בכלי.",
      code: `from mcp.server.fastmcp import FastMCP

mcp = FastMCP("orders")

@mcp.tool()
def get_order_status(order_id: str) -> dict:
    """Get the status and delivery date of an order by its number (e.g. A-4471).
    Use when the customer asks where their order is."""
    order = db.find_order(order_id)
    if order is None:
        return {"error": "Order not found"}
    return {"status": order.status, "eta": order.eta.isoformat()}

@mcp.resource("orders://policies/returns")
def returns_policy() -> str:
    """The current returns and refunds policy."""
    return open("policies/returns.md").read()

if __name__ == "__main__":
    mcp.run()`,
      steps: [
        { lines: "3", text: "יוצרים שרת עם שם. ה-host יראה אותו בשם הזה." },
        {
          lines: "5–8",
          text: "`@mcp.tool()` הופך פונקציה רגילה לכלי. ה-SDK בונה את הסכמה אוטומטית מה-type hints (`order_id: str`), וה-docstring הופך לתיאור שהמודל רואה. אז ה-docstring הוא בעצם הנחיה.",
        },
        {
          lines: "9–12",
          text: "הלוגיקה עצמה: שליפה ממסד הנתונים, והחזרת שגיאה ברורה אם לא נמצא. בשרת אמיתי מוסיפים כאן בדיקת הרשאות: האם המשתמש המחובר רשאי לראות את ההזמנה?",
        },
        { lines: "14–17", text: "Resource: מידע לקריאה, עם כתובת (URI). האפליקציה יכולה לצרף אותו להקשר." },
        { lines: "19–20", text: "מריצים. כברירת מחדל דרך stdio, לשימוש מקומי. לשרת מרוחק מגדירים תעבורת HTTP." },
      ],
    },

    { type: "h", text: "אבטחה ב-MCP" },
    {
      type: "callout",
      tone: "warn",
      title: "שרת MCP = קוד שרץ עם הרשאות",
      text: 'חיבור שרת MCP נותן לסוכן יכולות אמיתיות. שרת לא מוכר עלול לגנוב מידע, ותיאורי כלים יכולים להכיל הוראות זדוניות שהמודל יקרא ("tool poisoning"). בארגון: משתמשים רק בשרתים מוכרים ומאושרים, נותנים לכל שרת הרשאות מינימליות (קריאה בלבד אם אפשר), דורשים אישור לפעולות רגישות, ורושמים בלוג כל קריאה. נעמיק במודול 5.',
    },

    { type: "h", text: "A2A: סוכן מדבר עם סוכן" },
    {
      type: "p",
      text: "**A2A** (Agent2Agent) הוא פרוטוקול לתקשורת בין סוכנים, גם של ספקים וארגונים שונים. אם MCP מחבר סוכן ל**כלים ונתונים**, A2A מחבר סוכן ל**סוכן אחר**: סוכן הרכש של חברה א' שולח משימה לסוכן ההזמנות של ספק ב', ומקבל עדכוני סטטוס ותוצאה. כל סוכן מפרסם \"כרטיס\" שמתאר מה הוא יודע לעשות.",
    },
    {
      type: "table",
      headers: ["", "MCP", "A2A"],
      rows: [
        ["מחבר", "סוכן ↔ כלים ונתונים", "סוכן ↔ סוכן"],
        ["דוגמה", "סוכן קורא ל-Jira, ל-DB, לקבצים", "סוכן של ארגון אחד מעביר משימה לסוכן של ארגון אחר"],
        ["כמה זה נפוץ היום", "נפוץ מאוד", "מתפתח; עולה בעיקר בתרחישים בין ארגונים"],
      ],
    },

    { type: "h", text: "Agent Skills ו-AGENTS.md" },
    {
      type: "p",
      text: '**Skills** הם חבילות של הוראות, סקריפטים וקבצים שסוכן טוען **רק כשהוא צריך אותם**: למשל "איך ליצור מצגת בפורמט של החברה" או "איך להריץ את בדיקות הפרויקט". במקום להכניס את כל ההוראות לכל שיחה (יקר ומבלבל), הסוכן רואה רשימה קצרה של כישורים זמינים, ופותח את המלא רק כשהמשימה דורשת. **AGENTS.md** (ובכלים מסוימים CLAUDE.md) הוא קובץ בשורש פרויקט קוד שמסביר לסוכני קוד איך עובדים בפרויקט: איך מריצים, מה הכללים, מה לא לגעת.',
    },
    {
      type: "callout",
      tone: "tip",
      title: "מה צריך לדעת לראיון",
      text: "MCP – להבין לעומק ולדעת לבנות שרת פשוט. A2A ו-Skills – לדעת מה הם, מה ההבדל מ-MCP, ומתי הם רלוונטיים. ולהבין שכולם עונים על אותה שאלה: איך נותנים לסוכן בדיוק את מה שהוא צריך, בצורה סטנדרטית ובטוחה.",
    },
  ],
  takeaways: [
    "MCP = תקן פתוח לחיבור אפליקציות AI לכלים ונתונים: שרת אחד, כל host תואם. ניטרלי, תחת Linux Foundation.",
    "Host (האפליקציה), Client (החיבור), Server (חושף מערכת). שרת חושף Tools, Resources ו-Prompts.",
    "שרת מקומי דרך stdio; מרוחק דרך HTTP עם אימות.",
    "שרת MCP הוא קוד עם הרשאות: רק שרתים מאושרים, הרשאות מינימליות, אישורים ולוגים.",
    "A2A מחבר סוכן לסוכן (גם בין ארגונים); MCP מחבר סוכן לכלים.",
    "Skills נטענים לפי צורך; AGENTS.md מסביר לסוכני קוד איך לעבוד בפרויקט.",
  ],
  quiz: [
    {
      topic: "concepts",
      q: "איזו בעיה MCP פותר?",
      options: ["מהירות המודל", "כל אפליקציה מחברת כלים בדרך משלה; MCP מאפשר לכתוב חיבור אחד שכל אפליקציה תואמת יכולה להשתמש בו", "עלות טוקנים", "תרגום"],
      answer: 1,
      explain: "תקן אחד במקום אינטגרציה נפרדת לכל אפליקציה.",
    },
    {
      topic: "concepts",
      q: "מה ההבדל בין Tool ל-Resource ב-MCP?",
      options: ["אין הבדל", "Tool הוא פעולה שהמודל מחליט להפעיל; Resource הוא מידע לקריאה שהאפליקציה או המשתמש מצרפים", "Resource מהיר יותר", "Tool רק לקריאה"],
      answer: 1,
      explain: "שליטה שונה: כלים – המודל; משאבים – האפליקציה/המשתמש.",
    },
    {
      topic: "code",
      q: "בשרת FastMCP, מאיפה מגיע התיאור שהמודל רואה לכלי?",
      code: `@mcp.tool()
def get_order_status(order_id: str) -> dict:
    """Get the status and delivery date of an order by its number."""`,
      options: ["משם הקובץ", "מה-docstring של הפונקציה", "מה-README", "אין תיאור"],
      answer: 1,
      explain: "ה-docstring הופך לתיאור, וה-type hints לסכמה. לכן ה-docstring הוא בעצם הנחיה למודל.",
    },
    {
      topic: "customer",
      q: 'לקוח חושש: "אם נבנה על MCP, ננעל על ספק אחד". מה התשובה?',
      options: [
        '"נכון"',
        '"MCP הוא תקן פתוח תחת Linux Foundation, ונתמך על ידי ספקים וכלים רבים, כך ששרת אחד עובד עם כולם"',
        '"נשתמש ב-A2A במקום"',
        '"נכתוב אינטגרציה לכל ספק"',
      ],
      answer: 1,
      explain: "הניטרליות של התקן היא בדיוק היתרון.",
    },
    {
      topic: "security",
      q: 'עובד רוצה לחבר לעוזר ה-AI של החברה שרת MCP שמצא באינטרנט, שמבטיח "גישה לכל המיילים שלך". מה הסיכון?',
      options: ["אין סיכון", "קוד לא מוכר עם גישה למידע רגיש; עלול לדלוף מידע, ותיאורי כלים יכולים להכיל הוראות זדוניות", "רק איטיות", "רק עלות"],
      answer: 1,
      explain: "בארגון משתמשים רק בשרתים מאושרים, עם הרשאות מינימליות.",
    },
    {
      topic: "concepts",
      q: "מה ההבדל בין MCP ל-A2A?",
      options: ["אין הבדל", "MCP מחבר סוכן לכלים ונתונים; A2A מחבר סוכן לסוכן אחר, גם של ארגון או ספק אחר", "A2A ישן יותר", "MCP רק לקוד"],
      answer: 1,
      explain: "שני הפרוטוקולים משלימים זה את זה.",
    },
    {
      topic: "concepts",
      q: "מה היתרון של Agent Skills על פני הכנסת כל ההוראות להנחיה?",
      options: ["אין יתרון", "הסוכן טוען את ההוראות המלאות רק כשהמשימה דורשת, וכך חוסך טוקנים ובלבול", "Skills מהירים יותר לכתוב", "Skills לא צריכים מודל"],
      answer: 1,
      explain: "זה context engineering: רק מה שרלוונטי נכנס לחלון.",
    },
    {
      topic: "architecture",
      q: "חברה רוצה שעוזרי ה-AI שלה (צ'אט פנימי, Cursor למפתחים, ובוט שבנו) יוכלו כולם לחפש במערכת הקריאות שלהם. מה הדרך היעילה?",
      options: ["אינטגרציה נפרדת לכל אחד", "שרת MCP אחד למערכת הקריאות, שכל השלושה מתחברים אליו", "Fine-tuning", "RAG על כל קריאה"],
      answer: 1,
      explain: "שרת אחד, כל host תואם. וגם מקום אחד לנהל בו הרשאות ולוגים.",
    },
  ],
  practice: [
    {
      id: "review-mcp-server",
      kind: "review",
      title: "Code review: שרת MCP",
      scenario: "סוכן קוד כתב שרת MCP שיחובר לעוזר ה-AI הפנימי של החברה, כדי לתת גישה למערכת משאבי האנוש.",
      artifactLabel: "הקוד שהסוכן כתב",
      lang: "python",
      artifact: `mcp = FastMCP("hr")

@mcp.tool()
def query(sql: str) -> list:
    """Run any SQL."""
    return db.execute(sql).fetchall()

@mcp.tool()
def get_salary(employee_name: str) -> dict:
    """get salary"""
    return db.salary_by_name(employee_name)

@mcp.tool()
def update_employee(employee_id: str, fields: dict) -> str:
    db.update(employee_id, fields)
    return "ok"`,
      prompt: "מה הבעיות בשרת הזה? מה הייתם דורשים לפני שמחברים אותו?",
      issues: [
        "`query` מריץ כל SQL: המודל (או הוראה זדונית בתוכן) יכול לקרוא או למחוק כל דבר. צריך כלים ממוקדים, ובוודאי לא SQL חופשי על מערכת רגישה.",
        "`get_salary` לפי שם, בלי שום בדיקת הרשאות: כל עובד יכול לשאול על שכר של כל אחד. ההרשאה צריכה להיגזר מהמשתמש המחובר.",
        "`update_employee` משנה כל שדה, בלי docstring (המודל לא יודע מתי להשתמש), בלי ולידציה ובלי אישור.",
        'תיאורים חסרי ערך ("Run any SQL", "get salary").',
        "אין לוג של קריאות ואין אימות. שרת כזה צריך לרוץ מרוחק עם אימות, הרשאות מינימליות (רצוי קריאה בלבד) ותיעוד.",
      ],
    },
    {
      id: "design-mcp-plan",
      kind: "design",
      title: "לתכנן שרת MCP",
      scenario:
        "חברת לוגיסטיקה רוצה שנציגי השירות יוכלו לשאול את עוזר ה-AI שלהם על משלוחים: איפה משלוח, היסטוריית סטטוסים, ולפתוח בקשת איתור כשמשלוח תקוע. המערכת שלהם חושפת REST API.",
      prompt: "תכננו את השרת: אילו tools, resources ו-prompts, מה התיאור של כל tool, ואילו הגנות.",
      rubric: [
        "Tools ממוקדים: get_shipment_status, get_shipment_history (קריאה), create_trace_request (פעולה)",
        "תיאורים שמסבירים מתי להשתמש, פרמטרים ופורמט",
        'Resources: מדיניות שירות, זמני משלוח סטנדרטיים; Prompt: "סכם משלוח לשיחה עם לקוח"',
        "הרשאות: שרת מרוחק עם אימות; הנציג רואה רק משלוחים שמותר לו",
        "פעולת create_trace_request עם אישור הנציג, ולוג לכל קריאה",
      ],
      sample:
        'Tools: get_shipment_status(tracking_id) – "Current status and location of a shipment. Use when asked where a shipment is."; get_shipment_history(tracking_id) – "All status changes with timestamps. Use when a shipment seems stuck or the customer disputes a delivery."; create_trace_request(tracking_id, reason) – "Open a trace request with the operations team. Only after the history shows no update for 48 hours and the agent confirmed." Resources: orders://policies/service-levels (זמני משלוח), orders://policies/compensation. Prompt: "summarize_shipment_for_call" – סיכום קצר לנציג לפני שיחה. הגנות: שרת מרוחק מאחורי SSO של החברה; כל קריאה עם זהות הנציג, וה-API מחזיר רק משלוחים של הלקוחות שבטיפולו; create_trace_request דורש אישור בממשק; לוג של כל קריאה עם זהות, פרמטרים ותוצאה; אין כלי לשינוי כתובת או ביטול.',
    },
    {
      id: "predict-mcp-schema",
      kind: "predict",
      title: "קריאת קוד: מה המודל יראה?",
      scenario: "פונקציה מפושטת שמחקה את מה ש-FastMCP עושה: בונה הגדרת כלי מפונקציה Python.",
      lang: "python",
      runnable: true,
      code: `import inspect

def to_tool(fn):
    params = inspect.signature(fn).parameters
    types = {str: "string", int: "integer", bool: "boolean"}
    return {
        "name": fn.__name__,
        "description": (fn.__doc__ or "").strip(),
        "required": [p for p in params if params[p].default is inspect.Parameter.empty],
        "types": {p: types[params[p].annotation] for p in params},
    }

def search_shipments(customer_id: str, only_open: bool = True, limit: int = 10):
    """Find shipments of a customer. Use to list a customer's recent shipments."""

print(to_tool(search_shipments)["required"])`,
      question: "מה יודפס?",
      options: ["['customer_id', 'only_open', 'limit']", "['customer_id']", "[]", "['only_open', 'limit']"],
      answer: 1,
      explain: "רק לפרמטר `customer_id` אין ערך ברירת מחדל, ולכן רק הוא חובה. זה בדיוק מה שהמודל יראה בסכמה: שאר הפרמטרים אופציונליים.",
    },
  ],
};
