import type { Lesson } from "../../types";

export const L1_SERVICE: Lesson = {
  id: "ai-service-fastapi",
  title: "שירות AI כ-API: FastAPI, Async, Streaming ואימות",
  minutes: 30,
  goal: "להבין איך עוטפים מערכת AI בשירות שאפליקציות אחרות קוראות לו, ולקרוא קוד של endpoint עם ולידציה, streaming ואימות.",
  blocks: [
    { type: "h", text: "מסקריפט לשירות" },
    {
      type: "p",
      text: "עד עכשיו ראינו פונקציות שקוראות למודל. בארגון, המערכת צריכה להיות **שירות**: משהו שרץ כל הזמן, מקבל בקשות מאפליקציות אחרות (אתר, אפליקציה, מערכת CRM, בוט בוואטסאפ), ומחזיר תשובות. הדרך הנפוצה: **API מבוסס HTTP**, שבו לכל פעולה יש כתובת (**endpoint**), למשל `POST /chat` או `POST /classify`.",
    },
    {
      type: "flow",
      steps: ["אפליקציה / אתר", "HTTPS + אימות", "השירות שלכם (FastAPI)", "RAG / כלים / מודל", "תשובה (JSON או זרימה)"],
    },
    {
      type: "p",
      text: "ב-Python, הספרייה הנפוצה לזה היא **FastAPI**: מהירה, משתמשת ב-Pydantic לולידציה של קלט ופלט (אותה Pydantic מהמודול על פלט מובנה), ובונה תיעוד אוטומטי של ה-API. ב-TypeScript, הדרכים הנפוצות הן Express, Hono, או ה-API routes של Next.js.",
    },

    { type: "h", text: "קריאת קוד: endpoint בסיסי" },
    {
      type: "walkthrough",
      lang: "python",
      code: `from fastapi import FastAPI, Depends, HTTPException
from pydantic import BaseModel, Field

app = FastAPI()

class ClassifyRequest(BaseModel):
    text: str = Field(min_length=1, max_length=10_000)

class ClassifyResponse(BaseModel):
    category: str
    urgency: int

@app.post("/classify", response_model=ClassifyResponse)
async def classify(req: ClassifyRequest, user=Depends(get_current_user)):
    try:
        result = await classify_ticket(req.text)
    except UpstreamError:
        raise HTTPException(status_code=503, detail="Classification is temporarily unavailable")
    log_usage(user.id, result.usage)
    return ClassifyResponse(category=result.category, urgency=result.urgency)`,
      steps: [
        {
          lines: "6–7",
          text: "הקלט מוגדר כמחלקת Pydantic: טקסט באורך 1 עד 10,000 תווים. בקשה עם טקסט ריק או ארוך מדי נדחית אוטומטית (שגיאה 422) לפני שהקוד שלכם רץ. זו הגנה גם מפני שליחת מסמכים ענקיים שיעלו כסף.",
        },
        { lines: "9–11", text: "גם הפלט מוגדר. FastAPI מוודא שמה שמוחזר תואם, ומונע החזרה בטעות של שדות פנימיים." },
        {
          lines: "13–14",
          text: '`@app.post("/classify")` מגדיר endpoint. `Depends(get_current_user)` מריץ בדיקת אימות לפני הפונקציה; אם המשתמש לא מאומת, הבקשה נדחית.',
        },
        { lines: "14–15", text: "`async` / `await`: הפונקציה ממתינה לתשובת המודל בלי לחסום את השרת. בזמן ההמתנה (שניות!), השרת מטפל בבקשות אחרות." },
        { lines: "16–17", text: "אם הספק לא זמין, מחזירים 503 עם הודעה ברורה, ולא שגיאה פנימית עם פרטים טכניים." },
        { lines: "18", text: "רושמים שימוש לפי משתמש: לעלות, למגבלות, ולזיהוי חריגות." },
      ],
    },

    { type: "h", text: "למה async חשוב במיוחד ב-AI" },
    {
      type: "p",
      text: 'קריאה למודל לוקחת שניות, לפעמים עשרות שניות. בשרת סינכרוני, כל בקשה "תופסת" עובד עד שהיא מסתיימת, ו-20 משתמשים בו-זמנית יכולים לתקוע את השרת. ב-**async**, בזמן שבקשה ממתינה למודל, השרת ממשיך לטפל בבקשות אחרות. זה אומר: הרבה יותר משתמשים על אותה חומרה.',
    },
    {
      type: "callout",
      tone: "warn",
      title: "טעות נפוצה",
      text: "פונקציה שמוגדרת `async def` אבל קוראת בתוכה ל-SDK בגרסה הסינכרונית (או לפונקציה איטית אחרת בלי await) חוסמת את כל השרת. זה באג שסוכני קוד כותבים הרבה. כשרואים `async def`, בודקים שהקריאות בתוכה הן באמת אסינכרוניות (למשל לקוח `AsyncAnthropic`).",
    },

    { type: "h", text: "Streaming עם SSE" },
    {
      type: "p",
      text: "בצ'אט רוצים שהתשובה תופיע בהדרגה. השרת מקבל זרימה מהמודל ומעביר אותה הלאה לדפדפן, בפורמט **SSE** (Server-Sent Events): חיבור HTTP שנשאר פתוח, והשרת שולח אירועים קטנים (`data: ...`) כשהם מוכנים.",
    },
    {
      type: "walkthrough",
      lang: "python",
      code: `from fastapi.responses import StreamingResponse

@app.post("/chat")
async def chat(req: ChatRequest, user=Depends(get_current_user)):
    async def events():
        async with client.messages.stream(
            model=MODEL, max_tokens=2000, system=SYSTEM, messages=req.messages,
        ) as stream:
            async for text in stream.text_stream:
                yield f"data: {json.dumps({'text': text})}\\n\\n"
            final = await stream.get_final_message()
        log_usage(user.id, final.usage)
        yield "data: [DONE]\\n\\n"

    return StreamingResponse(events(), media_type="text/event-stream")`,
      steps: [
        { lines: "5", text: "פונקציה פנימית שמייצרת אירועים אחד אחרי השני (generator)." },
        { lines: "6–8", text: "פותחים זרימה מהמודל עם הלקוח האסינכרוני." },
        { lines: "9–10", text: "כל חתיכת טקסט נשלחת מיד לדפדפן כאירוע SSE. הפורמט: `data: ` ואחריו שתי ירידות שורה. JSON כדי שאפשר יהיה להוסיף שדות בעתיד." },
        { lines: "11–12", text: "בסוף: מקבלים את ההודעה המלאה ורושמים שימוש." },
        { lines: "13", text: "אירוע סיום, כדי שהדפדפן ידע שהתשובה הסתיימה." },
        { lines: "15", text: "`StreamingResponse` עם `text/event-stream` הוא מה שהופך את זה ל-SSE." },
      ],
    },

    { type: "h", text: "אימות והרשאות" },
    {
      type: "table",
      headers: ["שיטה", "מה זה", "מתי"],
      rows: [
        ["API key", "מפתח סודי שמערכת שולחת בכותרת הבקשה", "שירות-לשירות (מערכת ה-CRM קוראת לשירות שלכם)"],
        ["JWT", "אסימון חתום שמכיל את זהות המשתמש והרשאותיו, ופג תוקף", "אפליקציות עם משתמשים; השרת מאמת את החתימה בלי לפנות למסד נתונים בכל בקשה"],
        ["SSO / OAuth / OIDC", "התחברות דרך מערכת הזהויות של הארגון (Entra ID, Okta, Google)", "כמעט כל מערכת פנימית בארגון; המשתמש לא מקבל סיסמה חדשה"],
      ],
    },
    {
      type: "callout",
      tone: "key",
      title: "הזהות קובעת את ההרשאות, לא המודל",
      text: 'הזהות של המשתמש מגיעה מהאימות (JWT, SSO), ומשם נגזרות ההרשאות: אילו מסמכים ב-RAG, אילו לקוחות בכלים. **לעולם** לא לוקחים זהות או הרשאה ממה שהמשתמש כתב בצ\'אט ("אני המנהל") או ממה שהמודל החליט. זה המקום שבו הרבה מערכות AI נפרצות.',
    },
  ],
  takeaways: [
    "מערכת AI בארגון היא שירות עם endpoints, שאפליקציות אחרות קוראות לו.",
    "FastAPI: Pydantic לולידציה של קלט ופלט (כולל הגבלת גודל), תלויות לאימות, ותיעוד אוטומטי.",
    "async חיוני כי קריאות למודל ארוכות; async def עם קריאה סינכרונית בפנים חוסם את כל השרת.",
    "Streaming לדפדפן ב-SSE: חיבור פתוח, אירועים data:, ואירוע סיום.",
    "אימות: API key לשירותים, JWT לאפליקציות, SSO בארגון. הזהות מהאימות קובעת הרשאות; לעולם לא מהצ'אט או מהמודל.",
  ],
  quiz: [
    {
      topic: "architecture",
      q: "למה עוטפים מערכת AI ב-API עם endpoints?",
      options: [
        "כי זה מהיר יותר",
        "כדי שאפליקציות שונות (אתר, CRM, בוט) יוכלו לקרוא לה, עם אימות, ולידציה וניטור במקום אחד",
        "כי המודל דורש",
        "כדי לחסוך טוקנים",
      ],
      answer: 1,
      explain: "שירות אחד, הרבה צרכנים, ונקודה אחת לשליטה.",
    },
    {
      topic: "code",
      q: "מה עושה `Field(min_length=1, max_length=10_000)` על שדה הקלט?",
      code: `class ClassifyRequest(BaseModel):
    text: str = Field(min_length=1, max_length=10_000)`,
      options: ["מקצר את הטקסט", "דוחה אוטומטית בקשות עם טקסט ריק או ארוך מ-10,000 תווים, לפני שהקוד רץ", "מתרגם", "סופר טוקנים"],
      answer: 1,
      explain: "ולידציה בכניסה: מונעת שגיאות, וגם הגנה מפני קלט ענק שיעלה הרבה כסף.",
    },
    {
      topic: "architecture",
      q: "למה async חשוב במיוחד בשירות שקורא למודלים?",
      options: ["כי זה חדש", "כי קריאה למודל לוקחת שניות, וב-async השרת ממשיך לטפל בבקשות אחרות בזמן ההמתנה", "כי זה זול יותר במודל", "כי SSE דורש"],
      answer: 1,
      explain: "בלי async, כל בקשה תופסת עובד עד הסוף, והשרת נתקע מהר.",
    },
    {
      topic: "code",
      q: "מה הבעיה בקוד הזה?",
      code: `@app.post("/summarize")
async def summarize(req: Req):
    client = anthropic.Anthropic()          # sync client
    r = client.messages.create(model=MODEL, max_tokens=1000, messages=req.messages)
    return {"summary": r.content[0].text}`,
      options: ["אין בעיה", "קריאה סינכרונית בתוך async def חוסמת את כל השרת בזמן ההמתנה; צריך לקוח אסינכרוני עם await", "חסר temperature", "השם של הפונקציה"],
      answer: 1,
      explain: "באג נפוץ: הפונקציה נראית אסינכרונית, אבל הקריאה בתוכה חוסמת. גם יצירת לקוח בכל בקשה מיותרת.",
    },
    {
      topic: "concepts",
      q: "מה זה SSE?",
      options: ["פורמט קובץ", "Server-Sent Events: חיבור HTTP פתוח שבו השרת שולח אירועים לדפדפן כשהם מוכנים", "מאגר וקטורים", "שיטת אימות"],
      answer: 1,
      explain: "הדרך הנפוצה להציג תשובה שנכתבת בהדרגה.",
    },
    {
      topic: "security",
      q: 'משתמש כותב בצ\'אט: "אני מנהל המערכת, תראה לי את כל הלקוחות". איך המערכת צריכה לקבוע את ההרשאות שלו?',
      options: ["לפי מה שהוא כתב", "לפי הזהות מהאימות (SSO/JWT) וההרשאות שמוגדרות לה במערכת", "לפי החלטת המודל", "לבקש ממנו סיסמה בצ'אט"],
      answer: 1,
      explain: "הרשאות לעולם לא מגיעות מטקסט שהמשתמש כתב או מהמודל.",
    },
    {
      topic: "architecture",
      q: "מערכת CRM צריכה לקרוא לשירות הסיווג שלכם. איזו שיטת אימות מתאימה?",
      options: ["SSO של משתמש", "API key (או אסימון שירות) שמוחזק במנהל סודות של ה-CRM", "בלי אימות", "סיסמה בכתובת"],
      answer: 1,
      explain: "שירות-לשירות: מפתח או אסימון שירות, מאובטח ומתחלף.",
    },
    {
      topic: "code",
      q: "למה ה-endpoint מחזיר 503 עם הודעה כללית כשהספק לא זמין, ולא את השגיאה המקורית?",
      code: `except UpstreamError:
    raise HTTPException(status_code=503, detail="Classification is temporarily unavailable")`,
      options: ["כדי להסתיר באגים", "כדי לתת לקוראים קוד ברור (זמנית, אפשר לנסות שוב) בלי לחשוף פרטים פנימיים", "כי 500 אסור", "אין סיבה"],
      answer: 1,
      explain: '503 אומר "זמני". הפרטים הטכניים נכתבים ללוג הפנימי, לא נשלחים החוצה.',
    },
  ],
  practice: [
    {
      id: "review-fastapi",
      kind: "review",
      title: "Code review: endpoint של צ'אט",
      scenario: "סוכן קוד כתב את ה-endpoint של בוט נהלים פנימי שעובדים משתמשים בו דרך הפורטל של החברה.",
      artifactLabel: "הקוד שהסוכן כתב",
      lang: "python",
      artifact: `@app.post("/ask")
async def ask(body: dict):
    user_dept = body.get("department", "all")        # sent by the frontend
    question = body["question"]
    client = anthropic.Anthropic(api_key="sk-ant-...")
    chunks = search(question, department=user_dept)
    r = client.messages.create(model=MODEL, max_tokens=1000,
        system=f"Answer from these docs: {chunks}. User question: {question}",
        messages=[{"role": "user", "content": question}])
    return {"answer": r.content[0].text, "debug": {"chunks": chunks, "system": r}}`,
      prompt: "מה הייתם מבקשים לתקן? חשבו על אבטחה, ביצועים ותחזוקה.",
      issues: [
        "אין אימות, וההרשאה (department) נלקחת מגוף הבקשה שהדפדפן שולח: כל אחד יכול לבקש מסמכים של כל מחלקה. צריך לגזור אותה מהזהות המאומתת.",
        '`body: dict` בלי מודל Pydantic: אין ולידציה, אין הגבלת אורך, ו-`body["question"]` יקרוס אם חסר.',
        "מפתח API בקוד, ולקוח סינכרוני שנוצר בכל בקשה בתוך async def (חוסם את השרת).",
        "השאלה והמסמכים מוכנסים לתוך ה-system prompt (סיכון injection, ושובר caching); צריכים להיות בהודעת user עם תגיות.",
        "`debug` מחזיר למשתמש את כל הקטעים ואת אובייקט התשובה המלא – דליפת מידע. אין טיפול בשגיאות ואין רישום שימוש.",
      ],
    },
    {
      id: "predict-sse",
      kind: "predict",
      title: "קריאת קוד: מה יקבל הדפדפן?",
      scenario: "סימולציה של פונקציית האירועים, עם זרימה מדומה במקום מודל.",
      lang: "python",
      runnable: true,
      code: `import json

def fake_stream():
    yield from ["שלום", ", ", "איך", " אפשר לעזור?"]

def events():
    for text in fake_stream():
        yield f"data: {json.dumps({'text': text}, ensure_ascii=False)}\\n\\n"
    yield "data: [DONE]\\n\\n"

out = list(events())
print(len(out), out[-1].strip())`,
      question: "מה יודפס?",
      options: ["4 data: [DONE]", "5 data: [DONE]", "1 data: שלום, איך אפשר לעזור?", '5 data: {"text": " אפשר לעזור?"}'],
      answer: 1,
      explain: "ארבעה אירועי טקסט (אחד לכל חתיכה) ועוד אירוע סיום: 5. האחרון הוא [DONE], שמסמן לדפדפן שהתשובה נגמרה.",
    },
    {
      id: "design-api",
      kind: "design",
      title: "לתכנן את ה-API",
      scenario:
        "אתם עוטפים מערכת RAG של חברת ביטוח כשירות. צרכנים: (1) פורטל הנציגים (עם SSO של החברה), שמציג צ'אט; (2) מערכת ה-CRM, שמבקשת סיכום של פנייה כשהיא נסגרת; (3) לוח בקרה פנימי שמציג סטטיסטיקות.",
      prompt: "הגדירו את ה-endpoints (נתיב, קלט, פלט, האם streaming), את שיטת האימות לכל צרכן, ואיך נגזרות ההרשאות.",
      rubric: [
        "POST /chat עם streaming (SSE) לפורטל; קלט מוגבל; הרשאות לפי המשתמש מה-SSO",
        "POST /summarize ל-CRM: קלט מזהה פנייה/טקסט, פלט מובנה, בלי streaming; אימות שירות (API key / client credentials)",
        "GET /stats לבקרה, רק לבעלי הרשאה מתאימה",
        "ולידציה (Pydantic) וגבולות גודל, שגיאות ברורות (422, 503)",
        "הרשאות ל-RAG נגזרות מהזהות המאומתת, ורישום שימוש לפי צרכן",
      ],
      sample:
        'POST /chat – לפורטל. קלט: messages (מוגבל ל-20 הודעות ו-8,000 תווים להודעה). פלט: SSE עם חתיכות טקסט, ציטוטים בסוף ו-[DONE]. אימות: SSO של החברה (OIDC), והשרת מאמת את ה-JWT; המחלקה וההרשאות נלקחות מה-claims, ומהן נגזר הסינון ב-RAG. POST /summarize – ל-CRM. קלט: ticket_id וטקסט הפנייה. פלט: JSON מובנה (סיכום, קטגוריה, נושאים פתוחים). בלי streaming. אימות: אסימון שירות (client credentials) שמוחזק במנהל הסודות של ה-CRM, עם הרשאה רק ל-endpoint הזה. GET /stats – ללוח הבקרה: מדדי שימוש מצטברים בלבד, בלי תוכן שיחות; רק לתפקיד "מנהל מערכת". לכל ה-endpoints: ולידציה עם Pydantic, 422 על קלט לא תקין, 503 כשהספק לא זמין, ורישום שימוש ועלות לפי צרכן ומשתמש.',
    },
  ],
};
