import type { Lesson } from "../../types";

export const L3_AWS: Lesson = {
  id: "aws-for-ai",
  title: "AWS ל-AI: Bedrock, Knowledge Bases, Guardrails, AgentCore והרצה",
  minutes: 30,
  goal: "להכיר את שירותי AWS שמשמשים פתרונות AI, לדעת מתי כל אחד מתאים, ולהבין הרשאות וסודות בענן.",
  blocks: [
    { type: "h", text: "למה ענן, ולמה דווקא של הלקוח" },
    {
      type: "p",
      text: "רוב הארגונים כבר עובדים עם ענן אחד או יותר (AWS, Azure, Google Cloud), עם הסכמים, רשתות, הרשאות ונהלי אבטחה קיימים. פתרון AI שרץ **בתוך** הענן הזה עובר אישורים הרבה יותר מהר מפתרון שדורש ספק חדש. לכן AI Solutions Engineer צריך להכיר את השירותים הרלוונטיים בעננים הגדולים. בשיעור הזה AWS; בבא Azure ו-Google.",
    },

    { type: "h", text: "Amazon Bedrock: מודלים כשירות" },
    {
      type: "p",
      text: "**Amazon Bedrock** נותן גישה למודלים של כמה ספקים (Anthropic Claude, Amazon Nova, Meta Llama, Mistral, Cohere ועוד) דרך API אחד בתוך AWS. היתרונות ללקוח ארגוני: הנתונים נשארים בתוך AWS ובאזור שבחר, ההרשאות דרך IAM (אותה מערכת הרשאות של כל AWS), חיוב בחשבון ה-AWS הקיים, ואפשרות לחיבור פרטי בלי לעבור באינטרנט הציבורי.",
    },
    {
      type: "table",
      headers: ["שירות", "מה הוא עושה", "מתי"],
      rows: [
        ["Bedrock (מודלים)", "API לקריאה למודלים של ספקים שונים", "כל פתרון LLM ללקוח על AWS"],
        [
          "Bedrock Knowledge Bases",
          "RAG מנוהל: מחברים מקור (S3, SharePoint, Confluence, אתר), הוא מחלץ, מחלק, יוצר embeddings, מאחסן (OpenSearch, Aurora pgvector ועוד), ומאפשר שאילתה עם ציטוטים",
          "RAG בלי לבנות את הצינור; צוות קטן; זמן קצר",
        ],
        ["Bedrock Guardrails", "סינון קלט ופלט: נושאים אסורים, תוכן פוגעני, PII (זיהוי והסתרה), ובדיקת עיגון במקורות", "שכבת הגנה מנוהלת, אחידה לכל המודלים"],
        [
          "Bedrock AgentCore",
          "תשתית להרצת סוכנים בייצור: runtime, זיכרון, זהות והרשאות, gateway שהופך APIs לכלים (כולל MCP), ותצפית. עובד עם סוכנים שנבנו במסגרות שונות",
          "סוכנים בייצור על AWS",
        ],
        ["Titan Text Embeddings / Cohere Embed", "מודלי embedding דרך Bedrock", "embeddings בתוך AWS"],
        ["Batch inference", "עיבוד קבוצות גדולות בהנחה", "משימות לילה"],
      ],
    },
    {
      type: "callout",
      tone: "warn",
      title: "שירותים שמשתנים",
      text: "AWS מוסיפה, משנה ומפרישה שירותים כל הזמן. השירות הוותיק לסוכנים ב-Bedrock מוחלף בהדרגה ב-AgentCore, וגם שירותים ותיקים כמו Amazon Kendra ו-Q Business כבר לא המלצה ברירת מחדל ללקוח חדש. לפני שממליצים, בודקים בתיעוד ובחדשות של AWS מה הסטטוס הנוכחי.",
    },

    { type: "h", text: "איפה השירות שלכם רץ" },
    {
      type: "table",
      headers: ["אפשרות", "מה זה", "מתאים ל...", "שימו לב"],
      rows: [
        [
          "AWS Lambda",
          "פונקציה שרצה רק כשיש בקשה; משלמים לפי זמן ריצה",
          "נפח לא קבוע, משימות קצרות, אירועים (קובץ הועלה → לעבד)",
          "**Cold start**: הבקשה הראשונה אחרי זמן שקט איטית יותר, כי צריך להעלות את הסביבה; מגבלת זמן ריצה (15 דקות)",
        ],
        [
          "ECS Fargate",
          "containers מנוהלים, בלי לנהל שרתים",
          "שירות API שרץ כל הזמן, streaming, שיחות ארוכות",
          "משלמים גם כשאין תנועה (אפשר להגדיר מינימום נמוך וסקיילינג)",
        ],
        ["App Runner / Elastic Beanstalk", "פלטפורמות פשוטות יותר להרצת שירות", "פרויקטים קטנים", "פחות גמישות"],
        ["EKS (Kubernetes)", "Kubernetes מנוהל", "ארגונים שכבר עובדים עם Kubernetes", "מורכב; לא בוחרים בו בשביל שירות AI אחד"],
        [
          "EC2 / SageMaker",
          "שרתים / פלטפורמה לאימון ואירוח מודלים",
          "כשצריך לאמן או להריץ מודל משלכם (מודל פתוח, fine-tuning)",
          "רוב פרויקטי ה-LLM לא צריכים; מספיק לדעת מתי",
        ],
      ],
    },

    { type: "h", text: "הרשאות וסודות: IAM ו-Secrets Manager" },
    {
      type: "p",
      text: "**IAM** היא מערכת ההרשאות של AWS. העיקרון: לשירות שלכם יש **role** (תפקיד) עם הרשאות מינימליות: לקרוא רק למודלים שהוא צריך, לקרוא רק מה-bucket שלו, לגשת רק לסוד שלו. אין מפתחות AWS בקוד ובקבצים; הפלטפורמה (Lambda, ECS) נותנת לשירות את ה-role, וה-SDK משתמש בו אוטומטית.",
    },
    {
      type: "walkthrough",
      lang: "json",
      caption: "מדיניות IAM מינימלית לשירות שקורא למודל אחד ב-Bedrock וקורא סוד אחד.",
      code: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["bedrock:InvokeModel", "bedrock:InvokeModelWithResponseStream"],
      "Resource": "arn:aws:bedrock:eu-central-1::foundation-model/<model-id>"
    },
    {
      "Effect": "Allow",
      "Action": "secretsmanager:GetSecretValue",
      "Resource": "arn:aws:secretsmanager:eu-central-1:123456789012:secret:rag-db-*"
    }
  ]
}`,
      steps: [
        { lines: "5–8", text: "מותר לקרוא רק למודל אחד מסוים (ב-ARN), באזור מסוים, רק בשתי הפעולות של הפעלה וזרימה. לא `bedrock:*` ולא כל המודלים." },
        { lines: "9–13", text: "מותר לקרוא רק סוד אחד (פרטי ההתחברות למסד הנתונים), לא את כל הסודות בחשבון." },
        { lines: "7, 12", text: "האזור (`eu-central-1`, פרנקפורט) הוא גם החלטה של מיקום נתונים." },
      ],
    },
    {
      type: "p",
      text: "**Secrets Manager** שומר סודות (סיסמאות, מפתחות API של צד שלישי) מוצפנים, עם החלפה תקופתית ותיעוד גישה. השירות קורא את הסוד בזמן ריצה, בהרשאה שה-role נותן לו.",
    },
    {
      type: "callout",
      tone: "key",
      title: "ארכיטקטורה טיפוסית ב-AWS",
      text: "משתמש → API Gateway / Load Balancer (עם אימות דרך Cognito או SSO של הארגון) → שירות ב-ECS Fargate (או Lambda) → Bedrock למודל + Knowledge Base (או Aurora pgvector) ל-RAG + Guardrails → סודות ב-Secrets Manager, הרשאות ב-IAM role, לוגים ומדדים ב-CloudWatch, והכל באזור שהלקוח בחר.",
    },
  ],
  takeaways: [
    "פתרון שרץ בענן הקיים של הלקוח עובר אישורים מהר יותר.",
    "Bedrock: מודלים של כמה ספקים בתוך AWS. Knowledge Bases: RAG מנוהל. Guardrails: סינון ו-PII. AgentCore: סוכנים בייצור.",
    "שירותים משתנים ופורשים; בודקים סטטוס עדכני לפני המלצה.",
    "Lambda (נפח לא קבוע, cold start) מול Fargate (שירות שרץ כל הזמן, streaming). SageMaker/EC2 רק כשמריצים מודל משלכם.",
    "IAM role עם הרשאות מינימליות במקום מפתחות בקוד; סודות ב-Secrets Manager; האזור הוא גם מיקום הנתונים.",
  ],
  quiz: [
    {
      topic: "architecture",
      q: "מה היתרון המרכזי של Bedrock ללקוח ארגוני שכבר על AWS?",
      options: [
        "המודלים זולים יותר תמיד",
        "מודלים של כמה ספקים בתוך AWS: נתונים באזור שבחר, הרשאות IAM, חיוב קיים וחיבור פרטי",
        "הוא מאמן מודלים",
        "אין יתרון",
      ],
      answer: 1,
      explain: "השילוב בתשתית הקיימת הוא מה שמקצר אישורים.",
    },
    {
      topic: "architecture",
      q: "צוות של 2 מפתחים צריך RAG על SharePoint תוך חודש, על AWS. מה לבחון קודם?",
      options: ["לבנות צינור מאפס", "Bedrock Knowledge Bases עם מחבר ל-SharePoint", "SageMaker", "EKS"],
      answer: 1,
      explain: "שירות מנוהל שחוסך את רוב עבודת הצינור.",
    },
    {
      topic: "security",
      q: "איזה שירות ב-AWS מתאים לסינון PII ונושאים אסורים בקלט ובפלט של המודל?",
      options: ["IAM", "Bedrock Guardrails", "Lambda", "Secrets Manager"],
      answer: 1,
      explain: "Guardrails הוא שכבת הסינון המנוהלת.",
    },
    {
      topic: "architecture",
      q: "צ'אט עם streaming ושיחות של כמה דקות, עם תנועה קבועה במשך היום. איפה להריץ את השירות?",
      options: ["Lambda", "ECS Fargate (containers שרצים כל הזמן)", "SageMaker", "EC2 עם GPU"],
      answer: 1,
      explain: "שירות שרץ כל הזמן, חיבורים ארוכים ו-streaming מתאימים ל-containers.",
    },
    {
      topic: "concepts",
      q: "מה זה cold start ב-Lambda?",
      options: ["שגיאה", "השהיה בבקשה הראשונה אחרי זמן שקט, כי צריך להעלות את סביבת הריצה", "חיסכון בעלות", "גיבוי"],
      answer: 1,
      explain: "חשוב לצ'אטים: המשתמש הראשון בבוקר מחכה יותר.",
    },
    {
      topic: "architecture",
      q: "מתי באמת צריך SageMaker או EC2 עם GPU בפרויקט LLM?",
      options: ["תמיד", "כשמאמנים או מריצים מודל משלכם (מודל פתוח, fine-tuning); לא כשקוראים למודל דרך Bedrock", "לכל RAG", "ל-streaming"],
      answer: 1,
      explain: "רוב הפרויקטים קוראים למודל מנוהל ולא צריכים את זה.",
    },
    {
      topic: "security",
      q: "איך שירות ב-ECS ניגש ל-Bedrock בצורה הנכונה?",
      options: ["מפתח AWS בקובץ ההגדרות", "דרך IAM role שהפלטפורמה נותנת לשירות, עם הרשאות מינימליות", "מפתח בקוד", "עם המשתמש של המפתח"],
      answer: 1,
      explain: "אין מפתחות קבועים בקוד; ה-SDK משתמש ב-role אוטומטית.",
    },
    {
      topic: "code",
      q: "מה הבעיה במדיניות הזו?",
      code: `{ "Effect": "Allow", "Action": "bedrock:*", "Resource": "*" },
{ "Effect": "Allow", "Action": "secretsmanager:*", "Resource": "*" }`,
      options: ["אין בעיה", "הרשאות רחבות מדי: כל פעולה בכל מודל, וגישה (כולל מחיקה) לכל הסודות בחשבון", "חסר Version", "Allow לא תקין"],
      answer: 1,
      explain: "הרשאות מינימליות: רק הפעולות והמשאבים שהשירות צריך.",
    },
    {
      topic: "customer",
      q: "לקוח שואל אם להמשיך עם Amazon Kendra לחיפוש חדש. מה התשובה המקצועית?",
      options: [
        '"כן, תמיד"',
        '"בודקים מה הסטטוס הנוכחי של השירות ומה AWS ממליצה ללקוחות חדשים; היום לרוב Bedrock Knowledge Bases או OpenSearch"',
        '"לא משנה"',
        '"Kendra הכי חדש"',
      ],
      answer: 1,
      explain: "לדעת מה עדכני (ומה כבר לא מומלץ) זה חלק מהתפקיד.",
    },
  ],
  practice: [
    {
      id: "review-aws-arch",
      kind: "review",
      title: "בדיקת ארכיטקטורת AWS",
      scenario: "סוכן AI הציע ארכיטקטורה לבוט שירות של חברת ביטוח ישראלית על AWS.",
      artifactLabel: "ההצעה",
      artifact: `ארכיטקטורה:
- השירות ירוץ על EC2 אחד, עם GPU, "כדי שיהיה מהיר".
- המודל: נקרא ל-API של ספק המודל ישירות מהאינטרנט, עם מפתח שנשמר בקובץ config.yaml בשרת.
- RAG: נבנה צינור משלנו ב-Lambda, שרץ 20 דקות בכל לילה.
- הרשאות: למכונה יש role עם AdministratorAccess, כדי שלא יהיו בעיות.
- אזור: us-east-1, כי שם הכי זול.`,
      prompt: "מה הבעיות בהצעה? מה הייתם מציעים?",
      issues: [
        "EC2 עם GPU מיותר כשקוראים למודל מנוהל; ה-GPU לא עוזר. עדיף ECS Fargate (או Lambda) עם סקיילינג.",
        "מפתח בקובץ config בשרת, וקריאה לספק מחוץ ל-AWS: עדיף Bedrock עם IAM role (בלי מפתח), או לפחות Secrets Manager.",
        "Lambda מוגבלת ל-15 דקות; צינור של 20 דקות ייכשל. אפשר Knowledge Bases, או ECS task / Step Functions.",
        "AdministratorAccess הוא ההפך מהרשאות מינימליות: צריך role עם הרשאות רק למה שהשירות צריך.",
        "us-east-1 בשביל מחיר, ללקוח ביטוח ישראלי: צריך לבדוק דרישות מיקום נתונים ולבחור אזור מתאים (למשל אירופה, או אזור ישראל אם השירותים זמינים בו).",
      ],
    },
    {
      id: "predict-iam",
      kind: "predict",
      title: "קריאת קוד: האם מותר?",
      scenario: "בודק הרשאות מפושט, שמחקה את ההיגיון של IAM (בלי Deny ובלי תנאים).",
      lang: "python",
      runnable: true,
      code: `from fnmatch import fnmatch

policy = [
    {"actions": ["bedrock:InvokeModel"], "resource": "arn:bedrock:eu-central-1:model/claude-*"},
    {"actions": ["secretsmanager:GetSecretValue"], "resource": "arn:secrets:eu-central-1:rag-db-*"},
]

def allowed(action, resource):
    return any(action in s["actions"] and fnmatch(resource, s["resource"]) for s in policy)

checks = [
    ("bedrock:InvokeModel", "arn:bedrock:eu-central-1:model/claude-sonnet"),
    ("bedrock:InvokeModel", "arn:bedrock:us-east-1:model/claude-sonnet"),
    ("secretsmanager:GetSecretValue", "arn:secrets:eu-central-1:payments-key"),
    ("secretsmanager:DeleteSecret", "arn:secrets:eu-central-1:rag-db-prod"),
]
print([allowed(a, r) for a, r in checks])`,
      question: "מה יודפס?",
      options: ["[True, True, False, False]", "[True, False, False, False]", "[True, False, True, False]", "[True, False, False, True]"],
      answer: 1,
      explain:
        "רק הבקשה הראשונה מותרת. השנייה באזור אחר; השלישית לסוד שלא תואם ל-rag-db-*; הרביעית היא פעולת מחיקה שלא הותרה. כך נראות הרשאות מינימליות: כל דבר שלא הותר במפורש – אסור.",
    },
    {
      id: "design-aws",
      kind: "design",
      title: "לתכנן ארכיטקטורה על AWS",
      scenario:
        "רשת חנויות אופנה על AWS רוצה: (1) בוט לאתר שעונה על שאלות על מוצרים, משלוחים והחזרות (שיא של 200 שיחות בדקה בסופי שבוע); (2) עיבוד לילי של 10,000 ביקורות לזיהוי בעיות במוצרים. הנתונים באירופה.",
      prompt: "תארו את הארכיטקטורה: אילו שירותים לכל חלק, איפה כל רכיב רץ, ואיך מטפלים בהרשאות, סודות ואבטחה.",
      rubric: [
        "בוט: Fargate (streaming, תנועה קבועה עם סקיילינג) + Bedrock + Knowledge Base או pgvector ל-RAG + כלי לסטטוס הזמנה",
        "עיבוד לילי: Bedrock batch inference (או Lambda/ECS task מתוזמן), לא אותו שירות",
        "Guardrails ו-rate limit למשתמש באתר ציבורי",
        "IAM roles נפרדים עם הרשאות מינימליות; סודות ב-Secrets Manager",
        "אזור אירופי, CloudWatch ללוגים ומדדים",
      ],
      sample:
        "בוט: API Gateway עם rate limit לכל משתמש → שירות FastAPI ב-ECS Fargate עם auto scaling לפי עומס (מינימום 2 משימות, מקסימום לפי השיא) → Bedrock (מודל ביניים) עם streaming → Bedrock Knowledge Base על קטלוג המוצרים ומדיניות המשלוחים וההחזרות → כלי שקורא ל-API של מערכת ההזמנות (סטטוס בלבד, אחרי זיהוי הלקוח). Bedrock Guardrails לסינון נושאים ותוכן. עיבוד לילי: EventBridge מפעיל משימה שאוספת את הביקורות ושולחת ל-Bedrock batch inference בהנחה, ושומרת תוצאות ב-S3 ובדוח. הרשאות: role נפרד לבוט ולעיבוד הלילי, כל אחד רק למודל ולמשאבים שלו. סודות (API של מערכת ההזמנות) ב-Secrets Manager. הכל באזור eu-central-1. לוגים ומדדים ב-CloudWatch עם התראות על שגיאות, זמן תגובה ועלות.",
    },
  ],
};
