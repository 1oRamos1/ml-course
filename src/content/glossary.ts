/** Glossary: every core term in the course, a short definition, and the lesson that teaches it. */
export interface GlossaryEntry {
  term: string;
  def: string;
  /** "moduleId/lessonId" */
  lesson: string;
}

export const GLOSSARY: GlossaryEntry[] = [
  // Module 1: foundations
  {
    term: "Machine Learning",
    def: "למידה של דפוסים מדוגמאות עם תשובות, במקום כתיבת כללים ידנית. התוצר הוא מודל שמחזיר תחזית לקלט חדש.",
    lesson: "foundations/what-is-ml",
  },
  {
    term: "Supervised / Unsupervised",
    def: "מונחית: לומדים מדוגמאות עם תשובות (סיווג, רגרסיה). לא מונחית: מחפשים מבנה בנתונים בלי תשובות (clustering).",
    lesson: "foundations/what-is-ml",
  },
  {
    term: "Train / Validation / Test",
    def: "חלוקת הנתונים: לומדים על train, בוחרים הגדרות לפי validation, ומודדים פעם אחת על test שהמודל לא ראה.",
    lesson: "foundations/what-is-ml",
  },
  { term: "Overfitting", def: "המודל שינן את נתוני האימון ולא הכליל. סימן: ציון גבוה ב-train ונמוך ב-test.", lesson: "foundations/what-is-ml" },
  { term: "Data Leakage", def: "מידע מה-test או מהעתיד דולף לאימון, והציון בבדיקה מנופח. כשציון טוב מדי – חשדו.", lesson: "foundations/what-is-ml" },
  {
    term: "Precision / Recall / F1",
    def: "Precision: מתוך מה שסומן, כמה נכון. Recall: מתוך כל המקרים האמיתיים, כמה נתפסו. F1: איזון ביניהם. בוחרים לפי מחיר הטעות.",
    lesson: "foundations/what-is-ml",
  },
  { term: "Baseline", def: "הפתרון הפשוט ביותר (כללים, מילות מפתח, מודל קלאסי) שכל פתרון AI צריך לנצח כדי להצדיק את עלותו.", lesson: "foundations/what-is-ml" },
  {
    term: "Parameters / Gradient Descent",
    def: "הפרמטרים הם המשקלים שהרשת לומדת; gradient descent מזיז כל משקל צעד קטן בכיוון שמקטין את הטעות.",
    lesson: "foundations/neural-nets-embeddings",
  },
  {
    term: "Embedding",
    def: "ייצוג של טקסט כווקטור מספרים, כך שמשמעות דומה = וקטורים קרובים. הבסיס לחיפוש סמנטי ול-RAG.",
    lesson: "foundations/neural-nets-embeddings",
  },
  { term: "Cosine Similarity", def: "מדד קרבה בין וקטורים לפי הזווית ביניהם; קרוב ל-1 = משמעות דומה.", lesson: "foundations/neural-nets-embeddings" },
  {
    term: "Transformer / Attention",
    def: "הארכיטקטורה של מודלי השפה; כל טוקן מתחשב בכל האחרים, ולכן הקשר ארוך עולה יותר.",
    lesson: "foundations/neural-nets-embeddings",
  },
  {
    term: "Fine-tuning",
    def: "המשך אימון של מודל על דוגמאות שלכם. משנה סגנון והתנהגות; לא דרך אמינה להוסיף ידע.",
    lesson: "foundations/neural-nets-embeddings",
  },
  { term: "LoRA", def: "Fine-tuning זול: מאמנים שכבה קטנה של פרמטרים חדשים במקום את כל המודל.", lesson: "foundations/neural-nets-embeddings" },
  { term: "LLM", def: "מודל שפה גדול שמייצר טקסט טוקן אחרי טוקן לפי מה שהכי סביר שיבוא.", lesson: "foundations/how-llms-work" },
  {
    term: "Pre-training / Post-training / RLHF",
    def: "Pre-training: לומדים לחזות את הטוקן הבא על כמויות עצומות של טקסט. Post-training (כולל RLHF): לומדים לעקוב אחרי הוראות ולהיות מועילים ובטוחים.",
    lesson: "foundations/how-llms-work",
  },
  { term: "Knowledge Cutoff", def: "התאריך שעד אליו יש למודל ידע מהאימון. מידע עדכני או פנימי מכניסים בזמן השאלה.", lesson: "foundations/how-llms-work" },
  {
    term: "Hallucination",
    def: 'תשובה שנשמעת בטוחה אבל ממציאה עובדה, מקור או פונקציה. מצמצמים בעיגון, ציטוטים, "לא יודע", בדיקות ופיקוח.',
    lesson: "foundations/how-llms-work",
  },
  {
    term: "Reasoning Models",
    def: "מודלים שחושבים לפני שהם עונים. טובים במשימות מורכבות, איטיים ויקרים יותר; שולטים בהם דרך effort.",
    lesson: "foundations/how-llms-work",
  },
  { term: "Token", def: "חתיכת טקסט שהמודל מעבד. עלות, מגבלות ומהירות נמדדות בטוקנים; עברית דורשת יותר טוקנים לאותו תוכן.", lesson: "foundations/tokens-cost" },
  { term: "Context Window", def: "כמות הטוקנים המקסימלית בבקשה אחת: הוראות, כלים, מסמכים, היסטוריה ותשובה.", lesson: "foundations/tokens-cost" },
  { term: "TTFT", def: "Time To First Token: הזמן עד שהמילה הראשונה של התשובה מגיעה.", lesson: "foundations/tokens-cost" },
  {
    term: "Prompt Caching",
    def: "החלק הקבוע בתחילת הבקשה נשמר אצל הספק, וקריאה חוזרת שלו זולה ומהירה בהרבה. דורש תחילית זהה בדיוק.",
    lesson: "foundations/tokens-cost",
  },
  { term: "Batch API", def: "עיבוד קבוצת בקשות לא דחופות תוך שעות, בהנחה משמעותית (בדרך כלל כחצי מחיר).", lesson: "foundations/tokens-cost" },
  {
    term: "Temperature / Effort",
    def: "Temperature שולט באקראיות הבחירה; במודלי חשיבה רבים הוא מוגבל או הוסר, והשליטה עברה ל-effort: כמה המודל חושב.",
    lesson: "foundations/params-reasoning-multimodal",
  },
  { term: "max_tokens", def: "תקרה לאורך התשובה. נמוכה מדי = תשובה קטועה; בודקים את סיבת העצירה.", lesson: "foundations/params-reasoning-multimodal" },
  {
    term: "Multimodal",
    def: "מודלים שמקבלים גם תמונות ו-PDF: חשבוניות, טפסים, צילומי מסך. חלשים בכתב יד וסריקות גרועות.",
    lesson: "foundations/params-reasoning-multimodal",
  },
  {
    term: "Model Routing / Cascade",
    def: "שליחת כל בקשה למודל המתאים לה; cascade מתחיל במודל זול ומעביר לחזק רק כשצריך.",
    lesson: "foundations/choosing-models",
  },
  {
    term: "Open-weight Models",
    def: "מודלים שהמשקלים שלהם זמינים להרצה עצמית (Llama, Mistral, Qwen): שליטה ופרטיות, אבל עלות ותפעול כבדים.",
    lesson: "foundations/choosing-models",
  },

  // Module 2: working with LLMs
  {
    term: "API / SDK",
    def: "API: הממשק שבו קוד מדבר עם שירות. SDK: ספרייה רשמית שעוטפת אותו ומטפלת בחיבור, ניסיונות חוזרים ושגיאות.",
    lesson: "working-with-llms/api-call",
  },
  { term: "stop_reason", def: "למה המודל עצר: סיים, הגיע לתקרה, רוצה כלי, או סירב. בודקים לפני שמשתמשים בתשובה.", lesson: "working-with-llms/api-call" },
  {
    term: "System / User / Assistant",
    def: "שלושת התפקידים בשיחה: הוראות קבועות של המפתח, הבקשה של המשתמש, ותשובות קודמות של המודל.",
    lesson: "working-with-llms/roles-history-fewshot",
  },
  {
    term: "Zero-shot / Few-shot",
    def: "משימה בלי דוגמאות, או עם כמה דוגמאות של קלט ותשובה טובה בתוך ההנחיה.",
    lesson: "working-with-llms/roles-history-fewshot",
  },
  { term: "Compaction", def: "סיכום אוטומטי של היסטוריית שיחה ארוכה, כדי לשמור את העיקר ולחסוך טוקנים.", lesson: "working-with-llms/roles-history-fewshot" },
  {
    term: "Context Engineering",
    def: "ההחלטה מה נכנס לחלון ההקשר: הוראות, מסמכים, היסטוריה, כלים ותוצאות כלים, באיזה סדר ובאיזה אורך.",
    lesson: "working-with-llms/prompting",
  },
  {
    term: "XML Tags בהנחיה",
    def: "הפרדה בין סוגי תוכן (<documents>, <question>), כדי שהמודל יבין מה זה מה ותוכן חיצוני לא ייקרא כהוראה.",
    lesson: "working-with-llms/prompting",
  },
  { term: "Chain-of-Thought", def: "בקשה לחשוב שלב אחר שלב לפני התשובה. במודלי חשיבה זה מובנה.", lesson: "working-with-llms/cot-chaining" },
  { term: "Prompt Chaining", def: "פירוק משימה לשרשרת קריאות, כשהפלט של אחת הוא הקלט של הבאה.", lesson: "working-with-llms/cot-chaining" },
  {
    term: "Workflow Patterns",
    def: "שרשור, ניתוב, מקביליות, מתזמר-עובדים, מעריך-משפר: מבנים שבהם הקוד קובע את הסדר.",
    lesson: "working-with-llms/cot-chaining",
  },
  { term: "Prompt Versioning", def: "הנחיות נשמרות כקבצים עם גרסאות, וכל שינוי נבדק מול סט שאלות לפני שעולה.", lesson: "working-with-llms/cot-chaining" },
  {
    term: "Structured Outputs",
    def: "הספק אוכף שהפלט תואם לסכמה (JSON Schema). מבנה תקין מובטח; תוכן נכון – לא.",
    lesson: "working-with-llms/structured-output",
  },
  { term: "Pydantic", def: "ספריית Python להגדרת מבני נתונים ובדיקתם; משמשת להגדרת סכמות ולולידציה.", lesson: "working-with-llms/structured-output" },
  {
    term: "Prefill",
    def: "מילוי מוקדם של תחילת תשובת המודל כדי לכפות פורמט. הוסר במודלים חדשים; התחליף הוא structured outputs.",
    lesson: "working-with-llms/structured-output",
  },
  {
    term: "Exponential Backoff",
    def: "ניסיון חוזר אחרי שגיאה זמנית, עם המתנה שמוכפלת בכל פעם ותוספת אקראית (jitter).",
    lesson: "working-with-llms/api-in-production",
  },
  { term: "Rate Limits (RPM / TPM)", def: "מגבלות של בקשות או טוקנים לדקה. מתכננים לפי שיא, עם תור ו-Batch.", lesson: "working-with-llms/api-in-production" },
  {
    term: "Streaming",
    def: "התשובה נשלחת בחלקים בזמן שהמודל כותב; מקצר את ההמתנה הנתפסת ומונע timeouts בבקשות ארוכות.",
    lesson: "working-with-llms/api-in-production",
  },

  // Module 3: RAG
  { term: "RAG", def: "Retrieval-Augmented Generation: שולפים קטעים רלוונטיים מהמסמכים ונותנים למודל לענות מהם, עם ציטוט.", lesson: "rag/why-rag" },
  { term: "Retrieval", def: "שליפת קטעי מידע רלוונטיים ממאגר לפני שמעבירים אותם למודל.", lesson: "rag/why-rag" },
  { term: "Grounding", def: "עיגון התשובה במקורות שנשלפו, כך שהמודל עונה מהטקסט ולא מהזיכרון.", lesson: "rag/why-rag" },
  { term: "Vector Database", def: "מאגר ששומר וקטורים, טקסט ומטא-דאטה, ומחפש את הקרובים ביותר מהר, עם סינון.", lesson: "rag/embeddings-vector-db" },
  { term: "pgvector", def: "תוסף ל-PostgreSQL לאחסון וחיפוש וקטורים, ליד שאר הנתונים וההרשאות.", lesson: "rag/embeddings-vector-db" },
  { term: "ANN / HNSW", def: "חיפוש שכנים מקורב ומהיר על מיליוני וקטורים; HNSW הוא אינדקס בצורת גרף בשכבות.", lesson: "rag/embeddings-vector-db" },
  { term: "Chunking", def: "חלוקת מסמכים לקטעים (לפי מבנה, עם חפיפה) שהם היחידה שנשלפת.", lesson: "rag/ingestion-chunking" },
  { term: "Metadata", def: "מידע על כל קטע: מקור, הרשאות, תוקף, סוג. מאפשר סינון, ציטוט ועדכון.", lesson: "rag/ingestion-chunking" },
  {
    term: "Hybrid Search / BM25",
    def: "שילוב חיפוש סמנטי עם חיפוש מילות מפתח (BM25), שתופס מזהים מדויקים כמו מספרי טפסים וקודים.",
    lesson: "rag/hybrid-rerank-rewrite",
  },
  { term: "RRF", def: "Reciprocal Rank Fusion: איחוד דירוגים לפי מיקום, score += 1/(k + rank).", lesson: "rag/hybrid-rerank-rewrite" },
  { term: "Reranking", def: "מודל שמקבל שאלה וקטע יחד ומדרג מחדש את המועמדים; מדויק אבל איטי, ולכן רץ על עשרות מועמדים.", lesson: "rag/hybrid-rerank-rewrite" },
  { term: "Query Rewriting", def: 'שכתוב שאלת המשך ("ומה לגבי שנה שעברה?") לשאלה עצמאית לפני החיפוש.', lesson: "rag/hybrid-rerank-rewrite" },
  { term: "Citations", def: "ציון המקור בתשובה; מאפשר למשתמש לבדוק, ולקוד לוודא שלא צוטט מקור שלא נשלח.", lesson: "rag/grounding-citations" },
  { term: "Faithfulness", def: "האם כל טענה בתשובה נתמכת במקורות שנשלפו.", lesson: "rag/grounding-citations" },
  {
    term: "Recall@k / MRR",
    def: "מדדי שליפה: האם הקטע הנכון נמצא בין k הראשונים; וממוצע של 1 חלקי המיקום של הקטע הנכון הראשון.",
    lesson: "rag/rag-evaluation",
  },
  { term: "RAGAS", def: "ספרייה למדדי הערכה של RAG (faithfulness, relevance, context recall) עם מודל כשופט.", lesson: "rag/rag-evaluation" },
  { term: "LlamaIndex / LangChain", def: "ספריות לבניית אפליקציות LLM; LlamaIndex ממוקדת RAG, LangChain כללית יותר.", lesson: "rag/rag-evaluation" },

  // Module 4: agents
  { term: "Tool / Function Calling", def: "המודל מבקש להפעיל פונקציה שהגדרתם, עם פרמטרים; הקוד שלכם מריץ ומחזיר תוצאה.", lesson: "agents/tool-use" },
  { term: "Tool Description", def: "השם, התיאור והסכמה שהמודל רואה. קובעים מתי ואיך הוא ישתמש בכלי.", lesson: "agents/tool-use" },
  { term: "Agent Loop (ReAct)", def: "לחשוב, לפעול (כלי), לראות את התוצאה, ושוב, עד שהמשימה הושלמה. המודל מחליט על הדרך.", lesson: "agents/agent-loop" },
  { term: "תנאי עצירה ומגבלות", def: "מקסימום צעדים, תקציב, זמן וזיהוי חזרה, עם הסלמה לאדם כשמגיעים לגבול.", lesson: "agents/agent-loop" },
  { term: "Memory / State", def: "זיכרון עבודה (ההקשר), מצב מובנה ששורד הפסקות, וזיכרון ארוך טווח בין שיחות.", lesson: "agents/agent-loop" },
  {
    term: "Agent מול Workflow",
    def: "Workflow: הקוד קובע את הסדר (צפוי, זול). סוכן: המודל מחליט בכל צעד (גמיש, יקר, קשה לבדיקה).",
    lesson: "agents/agent-vs-workflow",
  },
  {
    term: "Multi-Agent",
    def: "כמה סוכנים עם תפקידים; לרוב מתזמר שמחלק לסוכני משנה. מתאים לעבודה מקבילה גדולה או להפרדת הרשאות.",
    lesson: "agents/agent-vs-workflow",
  },
  { term: "MCP", def: "Model Context Protocol: תקן פתוח לחיבור אפליקציות AI לכלים ולנתונים. שרת אחד עובד עם כל host תואם.", lesson: "agents/mcp-a2a-skills" },
  {
    term: "MCP: Tools / Resources / Prompts",
    def: "Tools: פעולות שהמודל מפעיל. Resources: מידע לקריאה. Prompts: תבניות שהמשתמש בוחר.",
    lesson: "agents/mcp-a2a-skills",
  },
  { term: "A2A", def: "Agent2Agent: פרוטוקול לתקשורת בין סוכנים, גם של ספקים וארגונים שונים. משלים ל-MCP.", lesson: "agents/mcp-a2a-skills" },
  {
    term: "Agent Skills / AGENTS.md",
    def: "Skills: חבילות הוראות שסוכן טוען רק כשצריך. AGENTS.md / CLAUDE.md: קובץ שמסביר לסוכני קוד איך לעבוד בפרויקט.",
    lesson: "agents/mcp-a2a-skills",
  },
  { term: "LangGraph", def: "ספרייה לבניית סוכנים וזרימות כגרף מצבים, עם שליטה גבוהה ונקודות אישור.", lesson: "agents/frameworks-hitl" },
  { term: "Human-in-the-loop", def: "נקודות שבהן אדם בודק או מאשר: לפני פעולה, טיוטה לבדיקה, הסלמה, או דגימה בדיעבד.", lesson: "agents/frameworks-hitl" },

  // Module 5: quality, security, privacy
  { term: "Evals", def: "בדיקות שיטתיות של מערכת AI על סט מקרים ידוע, כדי לדעת כמה טוב היא עובדת ושהשינוי לא קלקל.", lesson: "evals/why-evals" },
  { term: "Golden Dataset", def: "סט מקרים אמיתיים ומגוונים עם תשובה צפויה מאושרת, שמשמש לבדיקת המערכת.", lesson: "evals/why-evals" },
  { term: "בדיקות דטרמיניסטיות", def: "בדיקות בקוד בלי שיקול דעת: תווית נכונה, JSON תקין, אורך, אין מידע אישי, ציטוט קיים.", lesson: "evals/why-evals" },
  { term: "Golden Set Drift", def: "הסט מתיישן כשהמציאות משתנה; מרעננים מהייצור ומוסיפים כישלונות.", lesson: "evals/why-evals" },
  { term: "LLM-as-judge", def: "שימוש במודל כדי להעריך פלט לפי קריטריון ברור; חייב כיול מול בדיקה אנושית.", lesson: "evals/llm-judge-ci" },
  { term: "בדיקות רגרסיה ב-CI", def: "הרצת evals אוטומטית על כל שינוי, עם סף שחוסם העלאה.", lesson: "evals/llm-judge-ci" },
  { term: "Tracing", def: "תיעוד המסלול המלא של בקשה: שליפה, הנחיה, כלים, תשובה, זמן ועלות לכל שלב.", lesson: "evals/tracing-metrics" },
  { term: "p95", def: "הזמן שמתחתיו 95% מהבקשות; מייצג את חוויית המשתמשים הסובלים טוב יותר מממוצע.", lesson: "evals/tracing-metrics" },
  { term: "OpenTelemetry", def: "תקן פתוח לתיעוד traces ומדדים, שמונע נעילה לכלי ניטור אחד.", lesson: "evals/tracing-metrics" },
  { term: "Prompt Injection ישיר", def: "המשתמש עצמו כותב הוראות כדי לשנות את התנהגות המערכת.", lesson: "evals/llm-security" },
  { term: "Prompt Injection עקיף", def: "הוראות מוסתרות בתוכן שהמערכת קוראת (מייל, מסמך, אתר). מסוכן יותר, כי התוקף לא המשתמש.", lesson: "evals/llm-security" },
  { term: "Lethal Trifecta", def: "גישה למידע פרטי + חשיפה לתוכן לא אמין + יכולת לתקשר החוצה. שוברים לפחות רגל אחת.", lesson: "evals/llm-security" },
  {
    term: "OWASP Top 10 for LLM",
    def: "רשימת הסיכונים המרכזיים באפליקציות LLM (injection, דליפת מידע, excessive agency ועוד): השפה של צוותי אבטחה.",
    lesson: "evals/llm-security",
  },
  { term: "Guardrails", def: "שכבות סינון לפני ואחרי המודל: נושאים אסורים, תוכן פוגעני, מידע אישי, injection.", lesson: "evals/llm-security" },
  { term: "Least Privilege", def: "כל רכיב מקבל רק את ההרשאות והכלים שהוא חייב, ולא יותר.", lesson: "evals/llm-security" },
  { term: "PII", def: 'מידע שמזהה אדם: שם, ת"ז, טלפון, מייל, כתובת, ומידע רגיש כמו בריאות.', lesson: "evals/privacy-pii-regulation" },
  { term: "Presidio", def: "כלי קוד פתוח של מיקרוסופט לזיהוי והסתרה של מידע אישי, עם מזהים מותאמים.", lesson: "evals/privacy-pii-regulation" },
  {
    term: "Data Residency / ZDR",
    def: "דרישה שהנתונים יעובדו באזור מסוים; ו-Zero Data Retention: הספק לא שומר את הנתונים.",
    lesson: "evals/privacy-pii-regulation",
  },
  { term: "תיקון 13 / GDPR / EU AI Act", def: "רגולציית פרטיות בישראל ובאירופה, וחוק ה-AI האירופי לפי רמות סיכון.", lesson: "evals/privacy-pii-regulation" },

  // Module 6: cloud
  { term: "FastAPI", def: "ספריית Python לבניית שירותי API, עם Pydantic לולידציה ותמיכה ב-async.", lesson: "cloud/ai-service-fastapi" },
  { term: "async / await", def: "המתנה לשירות חיצוני בלי לחסום את השרת; חיוני כשקריאות למודל לוקחות שניות.", lesson: "cloud/ai-service-fastapi" },
  { term: "SSE", def: "Server-Sent Events: חיבור HTTP פתוח שבו השרת שולח אירועים לדפדפן, למשל תשובה שנכתבת בהדרגה.", lesson: "cloud/ai-service-fastapi" },
  { term: "JWT / SSO / OAuth", def: "דרכי אימות: אסימון חתום עם זהות המשתמש, והתחברות דרך מערכת הזהויות של הארגון.", lesson: "cloud/ai-service-fastapi" },
  { term: "Docker / Image / Container", def: "אריזת שירות עם כל התלויות שלו; image הוא החבילה, container הוא image שרץ.", lesson: "cloud/docker" },
  { term: "Docker Multi-stage", def: "בנייה בשני שלבים: שלב בנייה ושלב ריצה נקי וקטן, בלי כלי הבנייה.", lesson: "cloud/docker" },
  { term: "docker compose", def: "הגדרה והרצה של כמה שירותים יחד (API, Postgres, tracing), בעיקר לפיתוח.", lesson: "cloud/docker" },
  { term: "Amazon Bedrock", def: "שירות AWS לגישה למודלים של כמה ספקים בתוך AWS, עם IAM ובחירת אזור.", lesson: "cloud/aws-for-ai" },
  { term: "Bedrock Knowledge Bases", def: "RAG מנוהל ב-AWS: חיבור למקורות, חילוץ, חלוקה, embeddings ושאילתה עם ציטוטים.", lesson: "cloud/aws-for-ai" },
  { term: "Bedrock Guardrails", def: "שכבת סינון מנוהלת ב-AWS: נושאים, תוכן פוגעני, PII ובדיקת עיגון.", lesson: "cloud/aws-for-ai" },
  { term: "Bedrock AgentCore", def: "תשתית AWS להרצת סוכנים בייצור: runtime, זיכרון, זהות, gateway לכלים ותצפית.", lesson: "cloud/aws-for-ai" },
  {
    term: "Lambda / ECS Fargate",
    def: "Lambda: פונקציה שרצה לפי בקשה (cold start, מגבלת זמן). Fargate: containers מנוהלים שרצים כל הזמן.",
    lesson: "cloud/aws-for-ai",
  },
  { term: "Cold Start", def: "השהיה בבקשה הראשונה אחרי זמן שקט, כי צריך להעלות את סביבת הריצה.", lesson: "cloud/aws-for-ai" },
  { term: "IAM / Secrets Manager", def: "מערכת ההרשאות של AWS (roles עם הרשאות מינימליות), ושירות לשמירת סודות מוצפנים.", lesson: "cloud/aws-for-ai" },
  { term: "Microsoft Foundry", def: "שירות Azure (לשעבר Azure AI Foundry) לגישה למודלים ולבניית סוכנים.", lesson: "cloud/azure-and-gcp" },
  { term: "Azure AI Search", def: "שירות חיפוש מנוהל ב-Azure עם וקטורים, חיפוש היברידי ו-reranking; בסיס נפוץ ל-RAG.", lesson: "cloud/azure-and-gcp" },
  { term: "Managed Identity / Key Vault", def: "זהות מנוהלת לשירות ב-Azure (בלי מפתחות בקוד), ושירות סודות.", lesson: "cloud/azure-and-gcp" },
  { term: "CI/CD", def: "בדיקה אוטומטית של כל שינוי (CI) ופריסה אוטומטית וחוזרת (CD).", lesson: "cloud/cicd-iac" },
  { term: "OIDC בפריסה", def: "התחברות מה-CI לענן עם הרשאה זמנית, בלי מפתח קבוע.", lesson: "cloud/cicd-iac" },
  { term: "Terraform / CDK", def: "תשתית כקוד: הגדרת שירותי ענן בקוד, כך שסביבות זהות ושינויים נסקרים.", lesson: "cloud/cicd-iac" },

  // Module 7: coding agents
  { term: "Diff", def: "הצגת השינויים בקוד: מה נוסף ומה נמחק. הבסיס לסקירה.", lesson: "ai-coding/reading-code" },
  { term: "Acceptance Criteria", def: "תנאים בדיקים שמגדירים מתי משימה הושלמה; לסוכן, לסוקר וללקוח.", lesson: "ai-coding/planning-for-agents" },
  { term: "Plan Mode", def: "בקשה מסוכן להציג תוכנית לפני שהוא כותב קוד, כדי לתפוס אי-הבנות מוקדם.", lesson: "ai-coding/planning-for-agents" },
  {
    term: "Scope Creep (בסוכנים)",
    def: "סוכן שמשנה דברים שלא ביקשו: refactor, הגדרות, בדיקות. מזהים ברשימת הקבצים ששונו.",
    lesson: "ai-coding/reviewing-ai-code",
  },
  { term: "Mock", def: "החלפה של תלות חיצונית בגרסה מדומה בבדיקה. mock על הדבר שבודקים = בדיקה ריקה.", lesson: "ai-coding/reviewing-ai-code" },
  { term: "Mutation Testing", def: "שבירה מכוונת של הקוד כדי לבדוק שהבדיקות באמת נכשלות.", lesson: "ai-coding/verify-and-workflow" },

  // Module 8: solutions
  { term: "Discovery", def: "שלב האפיון: הבנת הבעיה, התהליך, הנתונים, המשתמשים, מדד ההצלחה והאילוצים.", lesson: "solutions/discovery" },
  { term: "Value vs Complexity", def: "מטריצה לבחירת מקרי שימוש: מתחילים בערך גבוה ומורכבות נמוכה.", lesson: "solutions/feasibility-value-roi" },
  { term: "ROI", def: "תשואה על ההשקעה: תועלת מול עלות חד-פעמית ושוטפת, וזמן החזר.", lesson: "solutions/feasibility-value-roi" },
  {
    term: "Build מול Buy",
    def: "לקנות מוצר לבעיה נפוצה, לבנות כשהתהליך ייחודי או דורש אינטגרציה עמוקה; לרוב שילוב.",
    lesson: "solutions/feasibility-value-roi",
  },
  {
    term: "HLD",
    def: "High-Level Design: מסמך ארכיטקטורה לאישור ולתיאום: רכיבים, זרימת נתונים, אינטגרציות, אבטחה וסיכונים.",
    lesson: "solutions/hld-integrations",
  },
  { term: "Webhook", def: "מערכת שולחת לכם הודעה כשאירוע קורה, במקום שתשאלו כל הזמן.", lesson: "solutions/hld-integrations" },
  { term: "POC", def: "Proof of Concept: ניסוי קצר שעונה על שאלה אחת על נתונים אמיתיים.", lesson: "solutions/poc-demo-pilot" },
  { term: "Success Criteria", def: "מדדי הצלחה מספריים עם סף, שהוסכמו מראש עם הלקוח.", lesson: "solutions/poc-demo-pilot" },
  { term: "Change Management", def: "העבודה שגורמת לאנשים לאמץ את הפתרון: שיתוף, אלופים, השתלבות, הדרכה ומשוב.", lesson: "solutions/change-expectations" },

  // Module 9: automation
  { term: "n8n", def: "כלי אוטומציה ויזואלי בקוד פתוח, שאפשר להריץ על שרתים שלכם, עם קופסאות AI וסוכנים.", lesson: "automation/automation-tools" },
  { term: "Make", def: "כלי אוטומציה ויזואלי נוח עם הרבה חיבורים מוכנים, מתאים לעסקים קטנים ובינוניים.", lesson: "automation/automation-tools" },
  {
    term: "Power Automate / Copilot Studio",
    def: "כלי האוטומציה ובניית הבוטים של מיקרוסופט, משולבים ב-Microsoft 365 ובהרשאות הארגון.",
    lesson: "automation/automation-tools",
  },
  { term: "Hybrid Automation", def: "חיבורים ותזמור בכלי ויזואלי, ולוגיקה רגישה (AI, הנחיות, evals) בשירות קוד.", lesson: "automation/visual-vs-code" },
];
