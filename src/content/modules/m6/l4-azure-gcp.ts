import type { Lesson } from "../../types";

export const L4_AZURE_GCP: Lesson = {
  id: "azure-and-gcp",
  title: "Azure ו-Google Cloud: אותם עקרונות, שמות אחרים",
  minutes: 20,
  goal: "להכיר את המקבילות ב-Azure וב-Google Cloud לשירותים שלמדנו, כדי לתכנן פתרון בכל ענן שהלקוח עובד איתו.",
  blocks: [
    { type: "h", text: "למה זה חשוב בישראל" },
    {
      type: "p",
      text: "הרבה ארגונים בישראל, במיוחד בנקים, ביטוח, ממשלה ותעשייה, עובדים עם מיקרוסופט: Office 365, Entra ID (לשעבר Azure AD), Teams, SharePoint. עבורם, פתרון AI ב-Azure משתלב בזהויות, בהרשאות ובנתונים שכבר קיימים. אחרים עובדים עם Google Cloud. החדשות הטובות: **העקרונות זהים**. מי שמבין את הארכיטקטורה ב-AWS צריך רק ללמוד את השמות.",
    },

    { type: "h", text: "מפת המקבילות" },
    {
      type: "table",
      headers: ["צורך", "AWS", "Azure", "Google Cloud"],
      rows: [
        [
          "מודלים כשירות",
          "Amazon Bedrock",
          "Microsoft Foundry (לשעבר Azure AI Foundry), כולל Azure OpenAI ומודלים של ספקים נוספים",
          "Vertex AI (Gemini ומודלים של ספקים נוספים)",
        ],
        ["חיפוש / RAG מנוהל", "Bedrock Knowledge Bases, OpenSearch", "Azure AI Search", "Vertex AI Search"],
        ["סינון תוכן / guardrails", "Bedrock Guardrails", "Azure AI Content Safety", "Vertex AI safety filters, Model Armor"],
        ["סוכנים מנוהלים", "Bedrock AgentCore", "Foundry Agent Service", "Vertex AI Agent Engine, ADK"],
        ["containers מנוהלים", "ECS Fargate, App Runner", "Azure Container Apps", "Cloud Run"],
        ["פונקציות", "Lambda", "Azure Functions", "Cloud Functions / Cloud Run functions"],
        ["Kubernetes", "EKS", "AKS", "GKE"],
        ["זהויות והרשאות", "IAM", "Entra ID + Azure RBAC, Managed Identity", "Cloud IAM, Service Accounts"],
        ["סודות", "Secrets Manager", "Key Vault", "Secret Manager"],
        ["Postgres מנוהל (עם pgvector)", "RDS / Aurora", "Azure Database for PostgreSQL", "Cloud SQL / AlloyDB"],
        ["לוגים ומדדים", "CloudWatch", "Azure Monitor, Application Insights", "Cloud Logging / Monitoring"],
        ["אחסון קבצים", "S3", "Blob Storage", "Cloud Storage"],
      ],
    },
    {
      type: "callout",
      tone: "tip",
      title: "השם החדש והישן",
      text: "Azure AI Foundry נקרא היום Microsoft Foundry. בראיונות ובמסמכים משתמשים בשם החדש, אבל מכירים גם את הישן, כי לקוחות עדיין אומרים אותו. אותו דבר עם Azure AD → Entra ID. שמות משתנים; העיקר להבין מה השירות עושה.",
    },

    { type: "h", text: "דגשים ב-Azure" },
    {
      type: "list",
      items: [
        "**Managed Identity:** המקבילה ל-IAM role. השירות מקבל זהות, ומקבל הרשאות למודל, ל-Key Vault ולחיפוש, בלי מפתחות בקוד.",
        "**Entra ID ו-SSO:** כמעט כל ארגון על מיקרוסופט מתחבר דרך Entra ID. לאפליקציה פנימית, האימות הטבעי הוא SSO דרכו, וההרשאות נגזרות מקבוצות Entra.",
        "**Azure AI Search:** חזק בחיפוש היברידי, עם reranking סמנטי מובנה, ומחברים ל-SharePoint ו-Blob. נפוץ מאוד כבסיס ל-RAG ב-Azure.",
        "**Copilot Studio ו-Power Platform:** הרבה לקוחות כבר משתמשים בהם לבניית בוטים ותהליכים בלי קוד (נדבר עליהם במודול 9). חשוב לדעת מתי הם מספיקים ומתי צריך פתרון מקוד.",
        "**אזורים ופרטיות:** בחירת אזור (למשל Israel Central, אם השירותים הדרושים זמינים בו, או אזור אירופי), ותנאי העיבוד של Azure OpenAI ושל מודלים אחרים ב-Foundry.",
      ],
    },

    { type: "h", text: "דגשים ב-Google Cloud" },
    {
      type: "list",
      items: [
        "**Vertex AI:** הפלטפורמה המרכזית: Gemini, מודלים של ספקים אחרים (כולל Claude), embeddings, הערכה ו-tuning.",
        "**Cloud Run:** דרך פשוטה ונפוצה מאוד להריץ container של שירות, עם סקיילינג אוטומטי עד אפס.",
        "**BigQuery:** לקוחות של Google מחזיקים שם הרבה נתונים; שילוב של AI עם הנתונים האלה הוא תרחיש נפוץ.",
      ],
    },

    { type: "h", text: "אותה ארכיטקטורה, שלושה עננים" },
    {
      type: "table",
      headers: ["רכיב", "AWS", "Azure", "Google"],
      rows: [
        ["כניסה ואימות", "API Gateway + Cognito/SSO", "API Management + Entra ID", "API Gateway + Identity Platform"],
        ["השירות", "ECS Fargate", "Container Apps", "Cloud Run"],
        ["מודל", "Bedrock", "Microsoft Foundry", "Vertex AI"],
        ["RAG", "Knowledge Bases / OpenSearch / pgvector", "Azure AI Search", "Vertex AI Search / AlloyDB"],
        ["סודות והרשאות", "Secrets Manager + IAM role", "Key Vault + Managed Identity", "Secret Manager + Service Account"],
      ],
    },
    {
      type: "callout",
      tone: "key",
      text: 'בראיון או בפגישה: לא צריך לזכור כל שם. צריך להראות שאתם יודעים לתרגם ארכיטקטורה בין עננים: "ב-Azure זה יהיה Container Apps עם Managed Identity, Foundry למודל ו-AI Search ל-RAG". ולפני פגישה עם לקוח, 10 דקות על התיעוד העדכני של הענן שלו.',
    },
  ],
  takeaways: [
    "בישראל הרבה ארגונים על מיקרוסופט; פתרון ב-Azure משתלב ב-Entra ID, SharePoint ו-Teams.",
    "המקבילות: Bedrock ↔ Microsoft Foundry ↔ Vertex AI; Knowledge Bases ↔ Azure AI Search ↔ Vertex AI Search; Fargate ↔ Container Apps ↔ Cloud Run.",
    "IAM role ↔ Managed Identity ↔ Service Account; Secrets Manager ↔ Key Vault ↔ Secret Manager.",
    "Azure AI Foundry נקרא היום Microsoft Foundry; Azure AD → Entra ID. מכירים את שני השמות.",
    "העיקר: לתרגם ארכיטקטורה בין עננים, ולבדוק תיעוד עדכני לפני פגישה.",
  ],
  quiz: [
    {
      topic: "architecture",
      q: "מה המקבילה ב-Azure ל-Amazon Bedrock?",
      options: ["Azure Functions", "Microsoft Foundry", "Key Vault", "AKS"],
      answer: 1,
      explain: "Foundry (לשעבר Azure AI Foundry) נותן גישה למודלים, כולל Azure OpenAI ומודלים של ספקים נוספים.",
    },
    {
      topic: "architecture",
      q: "לקוח על Azure רוצה RAG עם חיפוש היברידי ו-reranking מובנה. מה השירות הטבעי?",
      options: ["Azure Functions", "Azure AI Search", "Blob Storage", "Entra ID"],
      answer: 1,
      explain: "Azure AI Search הוא הבסיס הנפוץ ל-RAG ב-Azure.",
    },
    {
      topic: "security",
      q: "מה המקבילה ב-Azure ל-IAM role שמאפשר לשירות לגשת למשאבים בלי מפתח בקוד?",
      options: ["Key Vault", "Managed Identity", "API Management", "Entra ID Groups"],
      answer: 1,
      explain: "השירות מקבל זהות מנוהלת, ומקבל עליה הרשאות.",
    },
    {
      topic: "architecture",
      q: "מה המקבילה ב-Google Cloud ל-ECS Fargate / Azure Container Apps?",
      options: ["BigQuery", "Cloud Run", "Vertex AI", "GKE בלבד"],
      answer: 1,
      explain: "Cloud Run מריץ containers מנוהלים עם סקיילינג אוטומטי.",
    },
    {
      topic: "customer",
      q: 'לקוח אומר "אנחנו משתמשים ב-Azure AI Foundry". מה חשוב לדעת?',
      options: ["שזה שירות שלא קיים", "שזה השם הקודם של Microsoft Foundry; משתמשים בשם החדש אבל מבינים את הישן", "שזה שירות של AWS", "שזה Copilot"],
      answer: 1,
      explain: "שמות משתנים; הלקוחות לא תמיד מתעדכנים. מבינים את שניהם.",
    },
    {
      topic: "architecture",
      q: "ארגון שכל העובדים בו מתחברים עם חשבונות מיקרוסופט רוצה עוזר AI פנימי. איך האימות יעבוד באופן טבעי?",
      options: ["שם משתמש וסיסמה חדשים", "SSO דרך Entra ID, וההרשאות (כולל ב-RAG) נגזרות מקבוצות Entra", "API key לכל עובד", "בלי אימות"],
      answer: 1,
      explain: "משתמשים בזהויות הקיימות; אין צורך בסיסמאות חדשות.",
    },
    {
      topic: "architecture",
      q: "מה המקבילה ב-Azure ל-AWS Secrets Manager?",
      options: ["Blob Storage", "Key Vault", "Monitor", "Container Registry"],
      answer: 1,
      explain: "Key Vault שומר סודות, מפתחות ותעודות.",
    },
    {
      topic: "customer",
      q: 'בראיון מבקשים "לתרגם" ארכיטקטורת AWS שהצגתם ל-Azure. מה הכי חשוב להראות?',
      options: ["לזכור כל שם מוצר", "הבנה של התפקיד של כל רכיב והמקבילה שלו (שירות, מודל, RAG, זהויות, סודות), עם הסבר קצר", "להגיד ש-Azure פחות טוב", "לסרב"],
      answer: 1,
      explain: "העקרונות זהים; ההבנה היא מה שנבדק.",
    },
  ],
  practice: [
    {
      id: "design-translate",
      kind: "design",
      title: "לתרגם ארכיטקטורה ל-Azure",
      scenario:
        "בניתם ב-AWS: API Gateway עם Cognito → שירות FastAPI ב-ECS Fargate → Bedrock (Claude) + Bedrock Knowledge Base על מסמכים ב-S3 → Guardrails → Secrets Manager ו-IAM role → CloudWatch. לקוח חדש, בנק ישראלי שעובד רק עם Azure ו-Entra ID, רוצה אותו פתרון.",
      prompt: "תרגמו כל רכיב למקבילה ב-Azure, וציינו שני דברים שתבדקו במיוחד בבנק הזה.",
      rubric: [
        "API Management + Entra ID (SSO) במקום API Gateway + Cognito",
        "Azure Container Apps במקום ECS Fargate",
        "Microsoft Foundry במקום Bedrock (ובדיקה אם המודל הרצוי זמין שם ובאזור)",
        "Azure AI Search + Blob Storage במקום Knowledge Bases + S3; Content Safety במקום Guardrails",
        "Key Vault + Managed Identity, Azure Monitor/Application Insights; בדיקות: אזור/מיקום נתונים ותנאי עיבוד, והרשאות לפי קבוצות Entra",
      ],
      sample:
        "כניסה: Azure API Management, ואימות דרך Entra ID (SSO) במקום Cognito; ההרשאות נגזרות מקבוצות Entra. שירות: אותו container של FastAPI, ב-Azure Container Apps. מודל: Microsoft Foundry; בודקים אם המודל שבחרנו זמין שם ובאזור הנדרש, ואם לא – משווים מודל חלופי על סט הבדיקה. RAG: המסמכים ב-Blob Storage, אינדקס ב-Azure AI Search עם חיפוש היברידי ו-reranking סמנטי. Guardrails: Azure AI Content Safety, בתוספת guardrails בקוד. סודות והרשאות: Key Vault + Managed Identity לשירות. תצפית: Azure Monitor ו-Application Insights. בבנק אבדוק במיוחד: (1) אזור העיבוד ותנאי השמירה של המודל, מול דרישות הבנק והרגולטור; (2) חיבור רשת פרטי (Private Endpoints) כך ששום תעבורה לא עוברת באינטרנט הציבורי.",
    },
    {
      id: "review-cloud-mix",
      kind: "review",
      title: "בדיקת הצעה רב-עננית",
      scenario: "סוכן AI הציע ארכיטקטורה לרשות ממשלתית שעובדת עם Azure ו-Office 365.",
      artifactLabel: "ההצעה",
      artifact: `- אימות: נבנה מערכת משתמשים וסיסמאות משלנו.
- שירות: ב-Google Cloud Run, כי הוא הכי פשוט.
- מודל: ב-AWS Bedrock.
- RAG: נעתיק את כל קבצי SharePoint לדלי S3 פעם בשבוע.
- סודות: בקובץ .env שמשותף בין השרתים.`,
      prompt: "מה הבעיות? מה הייתם מציעים?",
      issues: [
        "שלושה עננים בשביל מערכת אחת, כשהלקוח עובד עם Azure: עוד ספקים, הסכמים, אישורי אבטחה ותעבורה בין עננים. עדיף הכל ב-Azure.",
        "מערכת משתמשים משלנו במקום SSO דרך Entra ID שכבר קיים: עוד סיסמאות, בלי ניהול מרכזי ובלי הרשאות לפי הקבוצות הקיימות.",
        "העתקת SharePoint ל-S3 פעם בשבוע: מידע ממשלתי יוצא לענן אחר, מאבד הרשאות, ומתעדכן באיחור. עדיף Azure AI Search עם מחבר ל-SharePoint ששומר הרשאות.",
        "סודות בקובץ .env משותף: צריך Key Vault ו-Managed Identity.",
        "לא נבדקו דרישות מיקום נתונים וסיווג מידע ממשלתי.",
      ],
    },
    {
      id: "predict-cloud-map",
      kind: "predict",
      title: "קריאת קוד: תרגום אוטומטי",
      scenario: "סקריפט קטן שמתרגם רשימת רכיבים מ-AWS ל-Azure, ומסמן מה לא נמצא.",
      lang: "python",
      runnable: true,
      code: `AWS_TO_AZURE = {
    "ECS Fargate": "Container Apps",
    "Bedrock": "Microsoft Foundry",
    "Secrets Manager": "Key Vault",
    "IAM role": "Managed Identity",
    "Knowledge Bases": "Azure AI Search",
}

design = ["Bedrock", "ECS Fargate", "DynamoDB", "Secrets Manager"]
translated = [AWS_TO_AZURE.get(c, f"?? {c}") for c in design]
print(translated)`,
      question: "מה יודפס?",
      options: [
        "['Microsoft Foundry', 'Container Apps', '?? DynamoDB', 'Key Vault']",
        "['Microsoft Foundry', 'Container Apps', 'Key Vault']",
        "שגיאת KeyError על DynamoDB",
        "['Bedrock', 'ECS Fargate', 'DynamoDB', 'Secrets Manager']",
      ],
      answer: 0,
      explain: "`dict.get` עם ערך ברירת מחדל לא זורק שגיאה, ומחזיר '?? DynamoDB' לרכיב שלא במפה. זה בדיוק המקום שבו צריך לחשוב: המקבילה ב-Azure היא Cosmos DB.",
    },
  ],
};
