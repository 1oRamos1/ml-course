import type { Lesson } from "../../types";

export const L2_DOCKER: Lesson = {
  id: "docker",
  title: "Docker: לארוז את השירות כך שירוץ בכל מקום",
  minutes: 25,
  goal: "להבין מה זה image ו-container, לקרוא Dockerfile ו-docker compose, ולזהות בעיות נפוצות.",
  blocks: [
    { type: "h", text: 'הבעיה: "אצלי זה עובד"' },
    {
      type: "p",
      text: "השירות רץ על המחשב של המפתח, עם גרסת Python מסוימת, ספריות מסוימות והגדרות מסוימות. על שרת אחר, משהו קטן שונה, ושום דבר לא עובד. **Docker** פותר את זה: אורזים את השירות **יחד עם כל מה שהוא צריך** (מערכת הפעלה בסיסית, Python, ספריות, הקוד) לחבילה אחת, שרצה אותו דבר בכל מקום: על המחשב, בשרת, ובכל ענן.",
    },
    {
      type: "table",
      headers: ["מושג", "מה זה", "אנלוגיה"],
      rows: [
        ["Dockerfile", "קובץ טקסט עם ההוראות לבניית החבילה", "מתכון"],
        ["Image", "החבילה הבנויה: קבצים + הגדרות, לא משתנה", "עוגה אפויה וארוזה"],
        ["Container", "image שרץ כרגע. אפשר להריץ הרבה containers מאותו image", "פרוסה שמגישים; אפשר כמה במקביל"],
        ["Registry", "מאגר שבו שומרים images (Docker Hub, Amazon ECR, Azure Container Registry)", "מחסן"],
      ],
    },
    {
      type: "p",
      text: "כמעט כל דרך להריץ שירות בענן היום (ECS, Kubernetes, Azure Container Apps, Cloud Run, ואפילו Lambda) יודעת להריץ container. לכן Dockerfile טוב הוא הבסיס לפריסה.",
    },

    { type: "h", text: "קריאת קוד: Dockerfile רב-שלבי" },
    {
      type: "walkthrough",
      lang: "dockerfile",
      caption: "Multi-stage build: שלב אחד בונה, שלב שני רץ. ה-image הסופי קטן ונקי יותר.",
      code: `FROM python:3.12-slim AS build
WORKDIR /app
RUN python -m venv /venv
COPY requirements.txt .
RUN /venv/bin/pip install --no-cache-dir -r requirements.txt

FROM python:3.12-slim
WORKDIR /app
COPY --from=build /venv /venv
COPY app/ app/
ENV PATH="/venv/bin:$PATH"
USER nobody
EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]`,
      steps: [
        {
          lines: "1",
          text: 'שלב ראשון, בשם `build`, מבוסס על image רשמי של Python 3.12 בגרסה מצומצמת (`slim`). גרסה מפורשת, לא "latest", כדי שהבנייה תהיה זהה בכל פעם.',
        },
        {
          lines: "3–5",
          text: "יוצרים סביבה וירטואלית ומתקינים בה את הספריות. מעתיקים קודם רק את `requirements.txt`, כדי ש-Docker ישמור את השכבה הזו ב-cache: אם רק הקוד השתנה, לא צריך להתקין הכל מחדש.",
        },
        { lines: "7", text: "שלב שני: מתחילים מ-image נקי. כל כלי הבנייה וקבצי הביניים מהשלב הראשון לא נכנסים." },
        { lines: "9–10", text: "מעתיקים רק את מה שצריך כדי לרוץ: הספריות המותקנות מהשלב הקודם, ואת הקוד." },
        { lines: "12", text: "`USER nobody`: השירות רץ כמשתמש בלי הרשאות, ולא כ-root. אם מישהו פורץ לשירות, הוא מוגבל." },
        { lines: "13–14", text: "הפורט שהשירות מאזין לו, והפקודה שמריצה את השרת (uvicorn מריץ את אפליקציית FastAPI)." },
      ],
    },
    {
      type: "callout",
      tone: "warn",
      title: "מה לא נכנס ל-image",
      text: "**סודות.** אף פעם לא `COPY .env` ולא `ENV API_KEY=...` בתוך ה-Dockerfile: כל מי שיש לו גישה ל-image יכול לחלץ אותם. סודות מגיעים בזמן ריצה, ממשתני סביבה שהפלטפורמה מזריקה או ממנהל סודות. ובנוסף: קובץ `.dockerignore` שמונע העתקה של `.env`, `.git`, ונתונים מקומיים.",
    },

    { type: "h", text: "docker compose: כמה שירותים יחד" },
    {
      type: "p",
      text: "מערכת AI אמיתית היא לא שירות אחד: יש השירות שלכם, מסד נתונים (Postgres עם pgvector), אולי כלי tracing (Langfuse), אולי תור. **docker compose** מגדיר את כולם בקובץ אחד ומריץ אותם יחד, בעיקר לפיתוח ולבדיקות מקומיות.",
    },
    {
      type: "walkthrough",
      lang: "yaml",
      code: `services:
  api:
    build: .
    ports: ["8000:8000"]
    env_file: .env                 # local secrets, not committed
    environment:
      DATABASE_URL: postgresql://app:app@db:5432/app
    depends_on: [db]

  db:
    image: pgvector/pgvector:pg16
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: app
      POSTGRES_DB: app
    volumes: ["pgdata:/var/lib/postgresql/data"]

volumes:
  pgdata:`,
      steps: [
        { lines: "2–8", text: "השירות שלכם: נבנה מה-Dockerfile בתיקייה, חושף פורט 8000, מקבל סודות מקובץ `.env` מקומי (שלא נכנס לריפו), ומחובר למסד הנתונים." },
        { lines: "7", text: "שימו לב: הכתובת של מסד הנתונים היא `db`, שם השירות. compose יוצר רשת פנימית שבה השירותים מוצאים זה את זה לפי שם." },
        { lines: "10–16", text: "Postgres עם pgvector, מ-image מוכן. הסיסמה כאן היא לפיתוח מקומי בלבד." },
        { lines: "16, 18–19", text: "`volume` שומר את הנתונים מחוץ ל-container, כך שהם לא נמחקים כשה-container נעצר או נבנה מחדש." },
      ],
    },
  ],
  takeaways: [
    "Docker אורז שירות עם כל התלויות שלו, כך שירוץ אותו דבר בכל מקום.",
    "Dockerfile = מתכון; image = חבילה בנויה; container = image שרץ; registry = מאגר images.",
    "Multi-stage: שלב בנייה ושלב ריצה נקי; גרסאות מפורשות; requirements לפני הקוד בשביל cache; משתמש לא-root.",
    "סודות לעולם לא בתוך ה-image; מזריקים בזמן ריצה, ומשתמשים ב-.dockerignore.",
    "docker compose מריץ כמה שירותים יחד (API, Postgres+pgvector, tracing) לפיתוח ובדיקות.",
  ],
  quiz: [
    {
      topic: "concepts",
      q: "מה ההבדל בין image ל-container?",
      options: ["אין הבדל", "image הוא החבילה הבנויה; container הוא image שרץ כרגע (ואפשר כמה מאותו image)", "container גדול יותר", "image רק בענן"],
      answer: 1,
      explain: "כמו תוכנה מותקנת מול תוכנה שרצה.",
    },
    {
      topic: "architecture",
      q: "למה multi-stage build?",
      options: [
        "כדי שהבנייה תהיה איטית יותר",
        "ה-image הסופי מכיל רק מה שצריך לריצה, בלי כלי בנייה: קטן יותר ועם פחות משטח תקיפה",
        "כי זה חובה",
        "כדי להריץ שני שירותים",
      ],
      answer: 1,
      explain: "פחות קבצים = הורדה מהירה יותר ופחות פגיעויות.",
    },
    {
      topic: "code",
      q: "למה מעתיקים את requirements.txt ומתקינים לפני שמעתיקים את הקוד?",
      code: `COPY requirements.txt .
RUN pip install -r requirements.txt
COPY app/ app/`,
      options: ["אין סיבה", "כדי ש-Docker ישתמש ב-cache: אם רק הקוד השתנה, שלב ההתקנה לא רץ מחדש", "כי הקוד תלוי בזה", "כדי לחסוך זיכרון"],
      answer: 1,
      explain: "כל הוראה היא שכבה. שכבה משתנה רק אם מה שלפניה השתנה.",
    },
    {
      topic: "security",
      q: "מה הבעיה בשורה `ENV ANTHROPIC_API_KEY=sk-ant-...` בתוך Dockerfile?",
      options: ["אין בעיה", "המפתח נשמר בתוך ה-image, וכל מי שיש לו גישה ל-image יכול לחלץ אותו", "המפתח לא יעבוד", "זה איטי"],
      answer: 1,
      explain: "סודות מוזרקים בזמן ריצה מהפלטפורמה או ממנהל סודות.",
    },
    {
      topic: "security",
      q: "למה `USER nobody` ב-Dockerfile?",
      options: ["כדי להאיץ", "כדי שהשירות לא ירוץ כ-root, ופריצה תהיה מוגבלת בהרשאות", "כי חובה ב-Python", "כדי להסתיר את השירות"],
      answer: 1,
      explain: "עקרון ההרשאות המינימליות, גם ברמת התהליך.",
    },
    {
      topic: "code",
      q: "בקובץ compose, למה הכתובת של מסד הנתונים היא `db` ולא localhost?",
      code: `DATABASE_URL: postgresql://app:app@db:5432/app`,
      options: ["טעות", "compose יוצר רשת פנימית שבה כל שירות נגיש לפי השם שלו", "db הוא שם קבוע של Postgres", "localhost לא עובד בלינוקס"],
      answer: 1,
      explain: "בתוך container, localhost הוא ה-container עצמו. השירות האחר נגיש לפי שם.",
    },
    {
      topic: "architecture",
      q: "למה ל-Postgres ב-compose מוגדר volume?",
      options: ["להאצה", "כדי שהנתונים יישמרו גם כשה-container נעצר או נבנה מחדש", "לאבטחה", "חובה"],
      answer: 1,
      explain: "container הוא זמני. נתונים קבועים יושבים ב-volume.",
    },
    {
      topic: "architecture",
      q: "למה כדאי `FROM python:3.12-slim` ולא `FROM python:latest`?",
      options: ["latest לא קיים", "גרסה מפורשת = בנייה זהה בכל פעם; latest עלול להשתנות ולשבור בלי שתדעו", "slim מהיר יותר בריצה", "אין הבדל"],
      answer: 1,
      explain: "אותו עיקרון כמו הצמדת גרסת מודל: שינויים קורים רק כשאתם בוחרים.",
    },
  ],
  practice: [
    {
      id: "review-dockerfile",
      kind: "review",
      title: "Code review: Dockerfile",
      scenario: "סוכן קוד כתב Dockerfile לשירות ה-RAG, שיעלה ל-ECS בייצור.",
      artifactLabel: "ה-Dockerfile",
      lang: "dockerfile",
      artifact: `FROM python:latest
COPY . .
RUN pip install -r requirements.txt
ENV ANTHROPIC_API_KEY=sk-ant-api03-abc123
ENV DATABASE_PASSWORD=SuperSecret1
CMD python app/main.py`,
      prompt: "מה הבעיות, ומה הייתם מבקשים לשנות?",
      issues: [
        "סודות (מפתח API וסיסמת מסד נתונים) בתוך ה-image. צריך להזריק בזמן ריצה (Secrets Manager / משתני סביבה של ECS), ולהחליף את המפתחות שנחשפו.",
        "`COPY . .` מעתיק הכל, כולל אולי `.env`, `.git` ונתונים מקומיים. צריך `.dockerignore` ולהעתיק רק את מה שצריך.",
        "`python:latest`: גרסה לא קבועה, ו-image מלא וגדול. עדיף גרסה מפורשת ו-slim, ו-multi-stage.",
        "ההתקנה אחרי העתקת כל הקוד: כל שינוי בקוד מתקין הכל מחדש. להעתיק requirements קודם.",
        "רץ כ-root, ו-`python app/main.py` במקום שרת ייצור (uvicorn/gunicorn) עם host ופורט מוגדרים.",
      ],
    },
    {
      id: "predict-layers",
      kind: "predict",
      title: "קריאת קוד: אילו שלבים ירוצו מחדש?",
      scenario: "סימולציה של ה-cache של Docker: כל שלב רץ מחדש אם הוא או שלב לפניו השתנו.",
      lang: "python",
      runnable: true,
      code: `steps = [
    ("FROM python:3.12-slim", "base"),
    ("COPY requirements.txt", "requirements"),
    ("RUN pip install",       "requirements"),
    ("COPY app/",             "code"),
    ("CMD uvicorn",           "code"),
]
changed = {"code"}   # only the app code changed since the last build

rebuild, invalid = [], False
for name, depends_on in steps:
    if invalid or depends_on in changed:
        invalid = True
        rebuild.append(name)
print(rebuild)`,
      question: "מה יודפס?",
      options: ["['COPY app/', 'CMD uvicorn']", "['RUN pip install', 'COPY app/', 'CMD uvicorn']", "כל השלבים", "[]"],
      answer: 0,
      explain:
        "רק הקוד השתנה, ולכן שלבי ההתקנה נלקחים מה-cache, ורק העתקת הקוד והשלבים שאחריה רצים מחדש. אילו `COPY app/` היה לפני ההתקנה, כל שינוי בקוד היה מריץ את `pip install` מחדש.",
    },
    {
      id: "design-compose",
      kind: "design",
      title: "לתכנן סביבה מקומית",
      scenario:
        "צוות של 4 מפתחים בונה מערכת RAG: שירות FastAPI, Postgres עם pgvector, Langfuse ל-tracing, ו-worker שמעדכן את המאגר כל לילה. כל מפתח מבזבז חצי יום על התקנה, וכל אחד עם גרסאות אחרות.",
      prompt: "תארו את קובץ ה-compose (אילו שירותים, מה כל אחד צריך) ואיך מטפלים בסודות ובנתונים. אפשר בטקסט או כ-YAML.",
      rubric: [
        "שירותים: api, worker (אותו image, פקודה אחרת), db (pgvector), langfuse",
        "חיבור בין שירותים לפי שם, depends_on",
        "סודות בקובץ .env מקומי שלא נכנס לריפו (+ .env.example)",
        "volume לנתוני Postgres (ול-Langfuse), ונתוני דוגמה לטעינה",
        "גרסאות מפורשות ל-images",
      ],
      sample:
        "services: api – build מה-Dockerfile, פורט 8000, env_file: .env, DATABASE_URL שמצביע על db, LANGFUSE_HOST שמצביע על langfuse, depends_on: db. worker – אותו build, עם command שמריץ את סקריפט עדכון המאגר (מקומית מריצים אותו ידנית), אותו env_file. db – pgvector/pgvector:pg16, volume pgdata, וסקריפט init שיוצר את הטבלאות ואת ה-extension. langfuse – image בגרסה מפורשת, עם מסד נתונים משלו (או schema נפרד) ו-volume. סודות: קובץ .env.example בריפו עם שמות המשתנים בלי ערכים; כל מפתח יוצר .env מקומי שנמצא ב-.gitignore. נתונים: סקריפט שטוען 50 מסמכים לדוגמה, כדי שכל אחד יקבל מאגר זהה. התוצאה: `docker compose up` ותוך דקות כולם עם אותה סביבה.",
    },
  ],
};
