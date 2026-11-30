import type { Lesson } from "../../types";

export const L1_API: Lesson = {
  id: "api-call",
  title: "האנטומיה של קריאה ל-API",
  minutes: 30,
  goal: "לקרוא קוד שקורא למודל אצל ספקים שונים, להבין כל חלק בבקשה ובתשובה, ולזהות בעיות נפוצות.",
  blocks: [
    { type: "h", text: "מה זה API ולמה עובדים דרכו" },
    {
      type: "p",
      text: "כשאתם משתמשים בצ'אט באתר, אתם מקלידים ומקבלים תשובה. מערכת בארגון עושה את אותו דבר, אבל מתוך קוד: שולחת בקשה (request) לשרת של ספק המודל ומקבלת תשובה (response) בפורמט מובנה, בדרך כלל JSON. הממשק הזה נקרא **API** (Application Programming Interface). כמעט כל פתרון AI בארגון, מבוט שירות ועד סוכן, בנוי על קריאות כאלה.",
    },
    {
      type: "p",
      text: "ספקים מספקים **SDK**: ספרייה רשמית לשפת תכנות (Python, TypeScript, Java ועוד), שעוטפת את ה-API ומטפלת בפרטים הטכניים: חיבור, אימות, ניסיונות חוזרים, המרת פורמטים ושגיאות מסודרות. תמיד עדיף SDK רשמי על קריאות HTTP ידניות, אלא אם יש סיבה טובה.",
    },
    {
      type: "flow",
      steps: ["הקוד שלכם", "SDK", "בקשת HTTPS + מפתח API", "שרת הספק: המודל רץ", "תשובת JSON", "SDK מחזיר אובייקט"],
    },

    { type: "h", text: "קריאה מלאה, חלק אחרי חלק" },
    {
      type: "walkthrough",
      lang: "python",
      caption: "קריאה עם ה-SDK של Anthropic ל-Python.",
      code: `import anthropic

client = anthropic.Anthropic()

response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=1000,
    system="You are a support assistant for an Israeli bank. Answer in Hebrew.",
    messages=[
        {"role": "user", "content": "איך אני מבטל הוראת קבע?"},
    ],
)

print(response.content[0].text)
print(response.stop_reason)
print(response.usage.input_tokens, response.usage.output_tokens)`,
      steps: [
        {
          lines: "1–3",
          text: "יוצרים לקוח. שימו לב שאין כאן מפתח: ה-SDK קורא אותו ממשתנה סביבה (`ANTHROPIC_API_KEY`). זה הנוהג הנכון; מפתח שכתוב בקוד עלול לדלוף לריפו, ובוטים סורקים את GitHub אחרי מפתחות תוך דקות.",
        },
        { lines: "6", text: "`model`: איזה מודל. משפיע על איכות, מהירות ועלות. בייצור מצמידים גרסה מפורשת." },
        { lines: "7", text: "`max_tokens`: תקרה לאורך התשובה. אם המודל מגיע אליה, התשובה נקטעת באמצע." },
        { lines: "8", text: "`system`: הוראות המערכת. מי המודל, מה התפקיד שלו, מה הכללים. המשתמש הסופי לא רואה את זה." },
        { lines: "9–11", text: "`messages`: השיחה עצמה. כל הודעה היא `user` (מה שהמשתמש כתב) או `assistant` (מה שהמודל ענה קודם)." },
        {
          lines: "14",
          text: "`content` היא רשימה של בלוקים (טקסט, ולפעמים גם קריאות לכלים או בלוקי חשיבה). כאן לוקחים את הטקסט של הבלוק הראשון. בקוד מקצועי עוברים על הבלוקים ובודקים את הסוג של כל אחד.",
        },
        {
          lines: "15",
          text: "`stop_reason`: למה המודל עצר. `end_turn` = סיים כרגיל. `max_tokens` = נקטע. `tool_use` = רוצה להפעיל כלי. `refusal` = סירב. בודקים את זה, אחרת מציגים למשתמש תשובה חתוכה או ריקה.",
        },
        { lines: "16", text: "`usage`: כמה טוקנים נצרכו. זה מה שמשלמים עליו. כדאי לשמור את זה בלוג לכל קריאה, כדי לדעת עלות לפנייה ולזהות חריגות." },
      ],
    },

    { type: "h", text: "אותו דבר אצל ספק אחר" },
    {
      type: "p",
      text: "כל הספקים עובדים בערך באותו מבנה: מודל, הוראות, הודעות, תקרה, ותשובה עם טקסט ונתוני שימוש. ההבדלים הם בשמות ובמיקום של השדות. כך נראית קריאה דומה ב-SDK של OpenAI, בממשק ה-Chat Completions הנפוץ:",
    },
    {
      type: "walkthrough",
      lang: "python",
      code: `from openai import OpenAI

client = OpenAI()

response = client.chat.completions.create(
    model="<model-name>",
    messages=[
        {"role": "system", "content": "You are a support assistant for an Israeli bank. Answer in Hebrew."},
        {"role": "user", "content": "איך אני מבטל הוראת קבע?"},
    ],
)

print(response.choices[0].message.content)
print(response.choices[0].finish_reason)
print(response.usage.prompt_tokens, response.usage.completion_tokens)`,
      steps: [
        { lines: "3", text: "גם כאן המפתח נקרא ממשתנה סביבה (`OPENAI_API_KEY`)." },
        { lines: "8", text: "ההבדל הבולט: הוראות המערכת הן הודעה עם `role: system` בתוך הרשימה, ולא פרמטר נפרד." },
        {
          lines: "13–15",
          text: "התשובה נמצאת ב-`choices[0].message.content`. סיבת העצירה נקראת `finish_reason`, והטוקנים `prompt_tokens` ו-`completion_tokens`. אותם מושגים, שמות אחרים. ל-OpenAI יש גם ממשק חדש יותר (Responses API) עם מבנה קצת שונה.",
        },
      ],
    },
    {
      type: "table",
      headers: ["מושג", "Anthropic Messages", "OpenAI Chat Completions"],
      rows: [
        ["הוראות מערכת", "פרמטר `system`", 'הודעה עם `role: "system"`'],
        ["טקסט התשובה", "`content[0].text`", "`choices[0].message.content`"],
        ["סיבת עצירה", "`stop_reason`", "`finish_reason`"],
        ["טוקנים", "`usage.input_tokens` / `output_tokens`", "`usage.prompt_tokens` / `completion_tokens`"],
        ["תקרת פלט", "`max_tokens` (חובה)", "אופציונלי; שם הפרמטר תלוי בממשק ובמודל"],
      ],
    },
    {
      type: "callout",
      tone: "tip",
      title: "למה זה חשוב לכם",
      text: "לקוחות עובדים עם ספקים שונים, ולפעמים עם כמה במקביל. מי שמבין את המבנה המשותף יכול לקרוא קוד של כל ספק, להשוות, ולזהות כשסוכן AI ערבב בטעות שדה של ספק אחד בקוד של ספק אחר (טעות נפוצה!). ספריות כמו LiteLLM או LangChain מאחדות את הממשקים, במחיר של עוד שכבה.",
    },

    { type: "h", text: "המודל לא זוכר" },
    {
      type: "p",
      text: 'כל קריאה ל-API עומדת בפני עצמה (stateless). "זיכרון" של צ\'אט הוא פשוט הקוד ששולח שוב את כל ההודעות הקודמות, כולל התשובות של המודל, בכל קריאה. נעמיק בזה בשיעור הבא.',
    },

    { type: "h", text: "מה יכול להשתבש" },
    {
      type: "p",
      text: "קוד שעובד בהדגמה נכשל בייצור בגלל דברים שלא קורים בהדגמה. אלה הדברים שבודקים כשקוראים קוד שקורא למודל, שלכם או של AI:",
    },
    {
      type: "table",
      headers: ["בעיה", "איך היא נראית", "מה צריך להיות"],
      rows: [
        ["מפתח בקוד", '`api_key="sk-..."` בתוך הקובץ', "משתנה סביבה או מנהל סודות; אף פעם לא בריפו"],
        ["אין טיפול בשגיאות", "אין `try`, או `except` שבולע הכל בשקט", "טיפול לפי סוג שגיאה (שיעור 6)"],
        ["תשובה קטועה", "לא בודקים `stop_reason`", "אם `max_tokens`, להגדיל או לטפל במפורש"],
        ["הנחה על מבנה התשובה", "`content[0].text` כשהבלוק הראשון הוא בכלל קריאה לכלי", "לבדוק את סוג הבלוק"],
        ["אין מדידה", "לא שומרים `usage`", "לוג של טוקנים ועלות לכל קריאה"],
        ["פרמטרים ישנים", "פרמטר שהוסר במודלים חדשים, שם מודל שפרש", "לבדוק מול התיעוד העדכני"],
        ["קלט משתמש בהוראות", "f-string שמכניס טקסט של משתמש לתוך ה-system", "להפריד: הוראות ב-system, תוכן משתמש בהודעה"],
      ],
    },
  ],
  takeaways: [
    "API = הדרך שבה קוד מדבר עם מודל. SDK רשמי עוטף אותו ומטפל בפרטים.",
    "בקשה כוללת: מודל, תקרת טוקנים, הוראות מערכת, והודעות user/assistant.",
    "בתשובה בודקים: סוג הבלוקים, `stop_reason` (נקטע? סירב? רוצה כלי?), ו-`usage` (עלות).",
    "ספקים שונים, אותם מושגים בשמות שונים. מי שמבין את המבנה קורא קוד של כל ספק.",
    "המודל לא זוכר בין קריאות. מפתחות לעולם לא בקוד. קלט משתמש לא בתוך ההוראות.",
  ],
  quiz: [
    {
      topic: "llm",
      q: "מה התפקיד של SDK?",
      options: ["לאמן את המודל", "ספרייה רשמית שעוטפת את ה-API ומטפלת בחיבור, אימות, ניסיונות חוזרים ושגיאות", "ממשק משתמש לצ'אט", "מאגר של הנחיות"],
      answer: 1,
      explain: "ה-SDK חוסך כתיבה ידנית של בקשות HTTP ומטפל בפרטים שקל לטעות בהם.",
    },
    {
      topic: "llm",
      q: "משתמשים מתלוננים שחלק מהתשובות נגמרות באמצע משפט. מה בודקים קודם?",
      options: ["את ה-system prompt", "את `stop_reason`: אם הוא `max_tokens`, התקרה נמוכה מדי", "את מהירות האינטרנט", "את השפה"],
      answer: 1,
      explain: "תשובה קטועה כמעט תמיד אומרת שהגיעה לתקרת הטוקנים. הקוד צריך לבדוק את זה ולא להציג תשובה חתוכה.",
    },
    {
      topic: "security",
      q: "איפה המקום הנכון למפתח ה-API?",
      options: ["בראש הקובץ, כדי שיהיה קל למצוא", "בקובץ README", "במשתנה סביבה או מנהל סודות, מחוץ לקוד", "בהערה בקוד"],
      answer: 2,
      explain: "מפתח שנכנס לריפו עלול לדלוף, ובוטים סורקים את GitHub אחרי מפתחות. מחוץ לקוד בלבד.",
    },
    {
      topic: "llm",
      q: "מה התפקיד של ה-system prompt?",
      options: ["להציג הודעת פתיחה למשתמש", "להגדיר למודל תפקיד, הקשר וכללים שחלים על כל השיחה", "להגביל את אורך התשובה", "לבחור את המודל"],
      answer: 1,
      explain: "ההוראות הקבועות של המערכת: מי המודל, למי הוא עונה, באיזה סגנון ומה מותר ואסור.",
    },
    {
      topic: "code",
      q: "בקוד שמשתמש ב-SDK של OpenAI, איפה נמצא טקסט התשובה?",
      options: ["`response.content[0].text`", "`response.choices[0].message.content`", "`response.text`", "`response.output`"],
      answer: 1,
      explain: "ב-Chat Completions של OpenAI התשובה ב-`choices[0].message.content`. `content[0].text` הוא המבנה של Anthropic.",
    },
    {
      topic: "code",
      q: "מה הבעיה בקוד הזה, שנכתב לעבודה מול ה-SDK של Anthropic?",
      code: `response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=500,
    messages=[
        {"role": "system", "content": "Answer in Hebrew."},
        {"role": "user", "content": question},
    ],
)`,
      options: ["אין בעיה", "ב-Anthropic הוראות המערכת הן פרמטר `system` נפרד, לא הודעה עם role של system ברשימה", "חסר temperature", "max_tokens גבוה מדי"],
      answer: 1,
      explain: "זה ערבוב של מבנה OpenAI בקוד של Anthropic, טעות נפוצה אצל סוכני קוד. מעבירים את ההוראות לפרמטר `system=`.",
    },
    {
      topic: "code",
      q: "הקוד מניח ש-`response.content[0].text` תמיד קיים. מתי זה עלול להיכשל?",
      options: ["אף פעם", "כשהבלוק הראשון הוא לא טקסט, למשל קריאה לכלי או בלוק חשיבה", "רק בעברית", "כשהתשובה ארוכה"],
      answer: 1,
      explain: "`content` היא רשימת בלוקים מסוגים שונים. קוד מקצועי עובר על הבלוקים ובוחר לפי הסוג.",
    },
    {
      topic: "cost",
      q: "למה כדאי לשמור את `usage` של כל קריאה בלוג?",
      options: ["כדי לעמוד בחוק", "כדי לדעת עלות לפנייה, לזהות חריגות (למשל לולאה שמתייקרת) ולתמחר נכון", "כדי לשפר את המודל", "אין סיבה"],
      answer: 1,
      explain: "בלי מדידה אין דרך לדעת כמה המערכת עולה או למה החשבון קפץ.",
    },
    {
      topic: "security",
      q: 'מה הבעיה בבניית ההוראות כך: `system=f"You help {user_name}. {user_message}"`?',
      options: ["זה איטי", "טקסט של משתמש נכנס לתוך ההוראות, וכך הוא יכול לשנות את הכללים (prompt injection)", "f-string לא עובד עם עברית", "אין בעיה"],
      answer: 1,
      explain: "תוכן מהמשתמש צריך להיות בהודעת user, לא בהוראות המערכת. נעמיק באבטחה במודול 5.",
    },
  ],
  practice: [
    {
      id: "review-api-code",
      kind: "review",
      title: "Code review: סקריפט סיכום פניות",
      scenario: "סוכן קוד כתב סקריפט שמסכם כל לילה את הפניות של היום ושולח למנהל. לפני שהוא עולה לשרת, אתם עושים review.",
      artifactLabel: "הקוד שהסוכן כתב",
      lang: "python",
      artifact: `import anthropic

client = anthropic.Anthropic(api_key="sk-ant-api03-Xk2...")

def summarize(tickets: list[str]) -> str:
    try:
        response = client.messages.create(
            model="claude-opus-5-5",
            max_tokens=200,
            messages=[{"role": "user", "content": "Summarize:\\n" + "\\n".join(tickets)}],
        )
        return response.content[0].text
    except Exception:
        return ""

summary = summarize(load_today_tickets())   # usually 300-800 tickets
send_email("manager@company.co.il", summary)`,
      prompt: "מה הייתם מבקשים לתקן לפני שזה רץ בייצור? סדרו לפי חומרה.",
      issues: [
        "מפתח API כתוב בקוד. הוא ייכנס לריפו ועלול לדלוף. צריך משתנה סביבה, ולהחליף (rotate) את המפתח הזה כי הוא כבר נחשף.",
        '`except Exception: return ""` בולע כל שגיאה בשקט, והמנהל יקבל מייל ריק בלי לדעת שמשהו נכשל. צריך לטפל לפי סוג שגיאה ולהתריע.',
        "`max_tokens=200` קטן מאוד לסיכום של מאות פניות, והתשובה כנראה תיקטע. לא בודקים `stop_reason`.",
        "300–800 פניות בבקשה אחת עלולות להיות קלט ענק ויקר. כדאי לבדוק גודל, ואולי לסכם בקבוצות.",
        "אין הוראות מערכת: לא מוגדר באיזו שפה, באיזה פורמט ומה חשוב בסיכום. ואין לוג של usage.",
        "המשימה רצה בלילה ולא דחופה, אז אפשר לשקול Batch בהנחה.",
      ],
    },
    {
      id: "predict-response",
      kind: "predict",
      title: "קריאת קוד: מה יודפס?",
      scenario: "זה מבנה מפושט של תשובה שהגיעה מה-API, וקוד שמעבד אותה.",
      lang: "python",
      runnable: true,
      code: `response = {
    "stop_reason": "max_tokens",
    "content": [{"type": "text", "text": "כדי לבטל הוראת קבע יש להיכנס ל"}],
    "usage": {"input_tokens": 1200, "output_tokens": 50},
}

text = "".join(b["text"] for b in response["content"] if b["type"] == "text")
if response["stop_reason"] != "end_turn":
    print("incomplete:", response["stop_reason"])
else:
    print(text)`,
      question: "מה יודפס?",
      options: ["הטקסט החלקי של התשובה", "incomplete: max_tokens", "שגיאה, כי אין end_turn", "שום דבר"],
      answer: 1,
      explain: "סיבת העצירה היא `max_tokens`, כלומר התשובה נקטעה (ורואים את זה גם בטקסט שנגמר באמצע). הקוד מזהה את זה ולא מציג טקסט חתוך.",
    },
    {
      id: "review-provider-mixup",
      kind: "review",
      title: "Code review: מעבר בין ספקים",
      scenario: "הלקוח ביקש לעבור מ-OpenAI ל-Anthropic. סוכן קוד ביצע את ההמרה. זה הקוד אחרי השינוי.",
      artifactLabel: "הקוד אחרי ההמרה",
      lang: "python",
      artifact: `import anthropic
client = anthropic.Anthropic()

def answer(question: str, history: list[dict]) -> str:
    response = client.messages.create(
        model="claude-opus-5-5",
        messages=[{"role": "system", "content": SYSTEM_PROMPT}] + history
                 + [{"role": "user", "content": question}],
    )
    log_cost(response.usage.prompt_tokens, response.usage.completion_tokens)
    return response.choices[0].message.content`,
      prompt: "מצאו את כל המקומות שבהם ההמרה לא הושלמה. מה צריך להיות בכל אחד?",
      issues: [
        "הוראות המערכת נשלחות כהודעה עם role של system. ב-Anthropic זה פרמטר `system=` נפרד.",
        "חסר `max_tokens`, שהוא פרמטר חובה ב-Messages API של Anthropic.",
        "`usage.prompt_tokens` ו-`completion_tokens` הם שמות של OpenAI. ב-Anthropic: `input_tokens` ו-`output_tokens`.",
        "`response.choices[0].message.content` הוא מבנה של OpenAI. ב-Anthropic עוברים על `response.content` ולוקחים בלוקים מסוג text.",
        "לא בודקים `stop_reason`, ולא ברור אם `history` בפורמט שמתאים לספק החדש. צריך להריץ ולבדוק, לא רק לקרוא.",
      ],
    },
  ],
};
