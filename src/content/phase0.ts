import type { Exercise, Phase, Project, QuizQuestion } from "./types";

/**
 * Phase 0: machine learning foundations.
 * Not part of the original prep file: it gives the "why" under embeddings, evals and model choice
 * that an AI Solutions Engineer has to explain to customers.
 */
export const PHASE0: Phase = {
  id: 0,
  title: "יסודות Machine Learning",
  when: "שבועות 0–1 · כ-20 שעות (אפשר לדלג אם יש רקע)",
  why: "לא צריך לאמן מודלי שפה, אבל צריך להבין מה קורה מתחת: למה embeddings עובדים, איך מודדים מסווג, מה זה overfitting ולמה golden set קטן מטעה. בלי היסודות האלה, הערכה (שלב 4) ובחירת מודל הופכות לניחוש.",
  concepts: [
    ["Supervised Learning", "לומדים מיפוי מקלט לפלט מתוך דוגמאות מתויגות. סיווג (קטגוריה) או רגרסיה (מספר). רוב מקרי ה-ML הקלאסי בארגונים נמצאים כאן."],
    [
      "Train / Validation / Test",
      "מחלקים את הנתונים: על train מאמנים, על validation בוחרים היפר-פרמטרים, ועל test מודדים פעם אחת בסוף. מדידה על נתוני האימון מנפחת את התוצאה.",
    ],
    [
      "Overfitting",
      "המודל שינן את נתוני האימון ולא הכליל. סימן מובהק: ציון גבוה ב-train ונמוך ב-validation. פתרונות: יותר נתונים, מודל פשוט יותר, regularization.",
    ],
    [
      "Precision / Recall / F1",
      "Precision: מתוך מה שסימנתי כחיובי, כמה באמת חיובי. Recall: מתוך כל החיוביים, כמה מצאתי. F1 הוא הממוצע ההרמוני. בוחרים לפי מחיר הטעות: פספוס הונאה יקר ← recall.",
    ],
    ["Embedding", "ייצוג של טקסט (או תמונה) כווקטור מספרים, כך שמשמעות דומה = וקטורים קרובים. הבסיס לחיפוש סמנטי, RAG, clustering וסיווג זול."],
    ["Cosine Similarity", "מדד קרבה בין וקטורים לפי הזווית ביניהם (−1 עד 1). בפועל, עם וקטורים מנורמלים, זו מכפלה סקלרית. זה מה שמאגר וקטורים מחשב."],
    ["Gradient Descent", "איך רשת לומדת: מחשבים כמה הפלט שגוי (loss), גוזרים את הכיוון שמקטין אותו, וזזים צעד קטן (learning rate). חוזרים מיליוני פעמים."],
    ["Transformer / Attention", "הארכיטקטורה של מודלי השפה. Attention מאפשר לכל טוקן 'להסתכל' על כל הטוקנים האחרים בהקשר. לכן עלות ההקשר גדלה עם האורך."],
    [
      "Fine-tuning",
      "המשך אימון של מודל קיים על נתונים שלכם. משנה סגנון והתנהגות, לא מוסיף ידע עדכני באופן אמין. ידע ← RAG; פורמט וטון ← הנחיה, ורק אחר כך fine-tuning.",
    ],
    ["Baseline", "הפתרון הפשוט ביותר שעובד (כלל, מילות מפתח, רגרסיה לוגיסטית). בלי baseline אי אפשר לדעת אם ה-LLM היקר באמת שווה את זה."],
  ],
  bullets: [
    "<b>Python לנתונים:</b> numpy (וקטורים ומטריצות), pandas (טבלאות, groupby, ניקוי), matplotlib לגרף מהיר. מספיקה רמה שמאפשרת לנתח לוגים ותוצאות evals.",
    "<b>scikit-learn:</b> fit / predict, train_test_split, cross_val_score, classification_report. לבנות baseline תוך 20 דקות.",
    "<b>מדדים:</b> accuracy מטעה כשהמחלקות לא מאוזנות. confusion matrix קודם, ואז precision/recall לפי מחיר הטעות העסקי.",
    "<b>איך LLM נוצר:</b> pre-training על טקסט (חיזוי הטוקן הבא), ואז post-training (הוראות, RLHF). מסביר למה מודל 'יודע' דברים עד תאריך מסוים וממציא כשלא.",
    "<b>Embeddings בפועל:</b> לחשב, לנרמל, cosine, top-k. להבין למה embedding של שאלה ושל תשובה לא תמיד קרובים (לכן יש reranking ושכתוב שאילתה).",
    "<b>מתי ML קלאסי ומתי LLM:</b> נתונים טבלאיים, נפח עצום וזמן תגובה של מילישניות ← ML קלאסי. טקסט חופשי, מעט דוגמאות, צורך בהסבר ← LLM. לפעמים שילוב: LLM מתייג, מודל קטן מגיש.",
  ],
  checks: [
    "להסביר overfitting עם דוגמה ולהציע שני פתרונות",
    "לחשב precision ו-recall מטבלת confusion ולהסביר מתי מעדיפים כל אחד",
    "לאמן baseline ב-scikit-learn ולמדוד אותו על test נפרד",
    "לחשב cosine similarity ב-numpy ולמצוא top-k",
    "להסביר ללקוח במשפט אחד מה זה embedding",
    "להסביר מתי fine-tuning ומתי RAG",
  ],
  flow: [["נתונים", "ניקוי וחלוקה", "Baseline", "מודל", "מדידה על test", "ניתוח שגיאות"]],
  deepDives: [
    {
      title: "למה מחלקים ל-train ו-test",
      body: [
        "דמיינו תלמיד שקיבל את שאלות המבחן מראש. הציון שלו גבוה, אבל זה לא אומר כלום על מה שהוא יודע. מודל שנמדד על הנתונים שעליהם אומן נמצא בדיוק באותו מצב.",
        "לכן שומרים בצד חלק מהנתונים (בדרך כלל 20%) ולא נוגעים בו עד המדידה הסופית. אם בוחרים הגדרות (למשל עומק עץ) לפי הציון על ה-test, גם הוא 'דולף', ולכן מוסיפים validation או cross-validation.",
        "**הקשר לעבודה עם LLMs:** golden set של evals הוא ה-test שלכם. אם משפרים את ההנחיה שוב ושוב מול אותן 20 שאלות, ההנחיה מתאימה את עצמה אליהן. מחזיקים סט נפרד שלא מסתכלים עליו בזמן הפיתוח.",
      ],
      example: `from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

X, y = load_breast_cancer(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=0, stratify=y)

deep = DecisionTreeClassifier(random_state=0).fit(X_tr, y_tr)        # no depth limit
print("train:", deep.score(X_tr, y_tr), "test:", deep.score(X_te, y_te))
# train: 1.0  test: ~0.91  -> memorised the training set (overfitting)

shallow = DecisionTreeClassifier(max_depth=3, random_state=0).fit(X_tr, y_tr)
print("train:", shallow.score(X_tr, y_tr), "test:", shallow.score(X_te, y_te))`,
      selfCheck: "למה ציון של 100% על נתוני האימון הוא סימן אזהרה ולא הישג?",
    },
    {
      title: "Precision מול Recall: לבחור לפי מחיר הטעות",
      body: [
        "מסווג פניות מסמן פניות 'דחופות'. Precision = מתוך מה שסימן כדחוף, כמה באמת דחוף. Recall = מתוך כל הפניות הדחופות, כמה הוא תפס.",
        "אם פנייה דחופה שפוספסה עולה ללקוח כסף, רוצים recall גבוה ומוכנים לקבל קצת אזעקות שווא. אם כל סימון מעיר נציג בלילה, רוצים precision גבוה.",
        "**בפגישה עם לקוח:** לא אומרים 'הדיוק 92%'. אומרים 'מתוך 100 פניות דחופות המערכת תופסת 95, ועל כל 10 התראות, אחת מיותרת'. זה מספר שמנהל מבין.",
      ],
      example: `def precision_recall(y_true, y_pred, positive=1):
    tp = sum(t == positive and p == positive for t, p in zip(y_true, y_pred))
    fp = sum(t != positive and p == positive for t, p in zip(y_true, y_pred))
    fn = sum(t == positive and p != positive for t, p in zip(y_true, y_pred))
    precision = tp / (tp + fp) if tp + fp else 0.0
    recall = tp / (tp + fn) if tp + fn else 0.0
    return precision, recall

print(precision_recall([1, 1, 0, 0, 1], [1, 0, 0, 1, 1]))  # (0.666..., 0.666...)`,
      selfCheck: "מערכת לזיהוי הונאות בכרטיסי אשראי: איזה מדד חשוב יותר, ולמה?",
    },
    {
      title: "Embeddings ו-cosine: הבסיס של כל RAG",
      body: [
        "מודל embedding הופך משפט לווקטור (למשל 1024 מספרים). משפטים עם משמעות דומה מקבלים וקטורים שמצביעים לכיוון דומה, גם אם אין להם מילים משותפות: 'איך מבטלים מנוי' ו'רוצה להפסיק את השירות'.",
        "Cosine similarity מודד את הזווית. אחרי נרמול כל וקטור לאורך 1, זו פשוט מכפלה סקלרית, ולכן חיפוש על מיליון קטעים הוא כפל מטריצה בווקטור.",
        "**המגבלה:** שאלה ותשובה הן טקסטים שונים בצורתם, ולכן לא תמיד קרובים. ומספרים, קודים ושמות מוצרים נתפסים גרוע. בגלל זה מוסיפים חיפוש מילות מפתח (היברידי) ו-reranker.",
      ],
      example: `import numpy as np

docs = np.array([[0.9, 0.1, 0.0],   # "ביטול מנוי"
                 [0.1, 0.9, 0.1],   # "שעות פתיחה"
                 [0.8, 0.2, 0.1]])  # "הפסקת שירות"
query = np.array([0.85, 0.15, 0.05])

docs_n = docs / np.linalg.norm(docs, axis=1, keepdims=True)
q_n = query / np.linalg.norm(query)
scores = docs_n @ q_n
print(scores.round(3), "top:", np.argsort(-scores)[:2])`,
      selfCheck: "למה חיפוש סמנטי לבד מתקשה למצוא 'טופס 101'?",
    },
    {
      title: "מה צריך לדעת על איך LLM עובד",
      body: [
        "מודל שפה הוא רשת transformer שאומנה לחזות את הטוקן הבא על כמויות עצומות של טקסט. אחרי זה מאמנים אותו לעקוב אחרי הוראות ולהיות מועיל ובטוח (post-training).",
        "שלוש השלכות מעשיות: (1) הידע שלו קפוא בתאריך האימון, ולכן מידע ארגוני ועדכני מגיע מ-RAG או מכלים. (2) הוא תמיד מייצר טקסט סביר, גם כשאין לו תשובה. זו ההזיה. (3) העלות והזמן תלויים במספר הטוקנים בקלט ובפלט.",
        "**Fine-tuning** משנה התנהגות וסגנון, אבל הוא דרך גרועה להכניס עובדות: יקר לעדכן, ואין ציטוטים. ברוב הפרויקטים מתחילים בהנחיה, ממשיכים ל-RAG, ו-fine-tuning רק אם נמדד צורך.",
      ],
      selfCheck: "לקוח רוצה 'לאמן את המודל על המסמכים שלנו'. מה תשאלו ומה תציעו?",
    },
  ],
};

export const PHASE0_QUIZ: QuizQuestion[] = [
  {
    p: 0,
    q: "מודל מקבל 99% על train ו-71% על validation. מה הכי סביר?",
    o: ["Underfitting", "Overfitting", "דליפת מידע מה-test", "המחלקות מאוזנות"],
    a: 1,
    e: "פער גדול בין train ל-validation הוא הסימן הקלאסי לשינון. פתרונות: מודל פשוט יותר, regularization, יותר נתונים.",
  },
  {
    p: 0,
    q: "ב-1,000 פניות יש 20 דחופות. מסווג שמסמן תמיד 'לא דחוף' יקבל accuracy של:",
    o: ["50%", "80%", "98%", "2%"],
    a: 2,
    e: "980 מתוך 1,000 נכונות, אבל recall על הדחופות הוא 0. לכן accuracy מטעה בנתונים לא מאוזנים.",
  },
  {
    p: 0,
    q: "במערכת שמזהה פניות על סכנת חיים, מה המדד שהכי חשוב למקסם?",
    o: ["Precision", "Recall", "Accuracy", "Latency"],
    a: 1,
    e: "פספוס יקר מאוד, אזעקת שווא זולה יחסית. מקסמים recall ומוודאים ש-precision נשאר סביר.",
  },
  {
    p: 0,
    q: "מה מודדת cosine similarity בין שני embeddings?",
    o: ["את ההפרש באורך הטקסטים", "את הזווית בין הווקטורים, כלומר דמיון בכיוון", "את מספר המילים המשותפות", "את מספר הטוקנים"],
    a: 1,
    e: "Cosine מתעלמת מאורך הווקטור ומודדת כיוון. אחרי נרמול היא שווה למכפלה סקלרית.",
  },
  {
    p: 0,
    q: "לקוח רוצה שהבוט יענה לפי הנהלים העדכניים, שמשתנים כל חודש. מה הגישה המתאימה?",
    o: ["Fine-tuning חודשי", "RAG על מאגר הנהלים", "הנחיה ארוכה עם כל הנהלים", "אימון מודל מאפס"],
    a: 1,
    e: "RAG מאפשר לעדכן ידע בלי אימון ולתת ציטוטים. Fine-tuning מתאים להתנהגות ולסגנון, לא לעובדות משתנות.",
  },
  {
    p: 0,
    q: "למה בוחרים היפר-פרמטרים לפי validation ולא לפי test?",
    o: ["כי test קטן מדי", "כדי שה-test יישאר מדידה בלתי תלויה של הביצועים", "כי validation מהיר יותר", "אין הבדל"],
    a: 1,
    e: "כל החלטה שמתקבלת לפי ה-test 'מדליפה' אותו, והציון הסופי יוצא אופטימי מדי.",
  },
  {
    p: 0,
    q: "לפני שמציעים פתרון LLM לסיווג פניות, מה הצעד הראשון הנכון?",
    o: ["לבחור את המודל הכי חזק", "לבנות baseline פשוט ו-golden set למדידה", "לעשות fine-tuning", "לבנות ממשק משתמש"],
    a: 1,
    e: "Baseline (מילות מפתח או רגרסיה לוגיסטית) ו-golden set הם הדרך היחידה לדעת אם ה-LLM מצדיק את העלות.",
  },
  {
    p: 0,
    q: "למה עלות וזמן התגובה של LLM גדלים עם אורך ההקשר?",
    o: ["כי המודל קורא את הטקסט פעמיים", "כי attention מחשב קשרים בין הטוקנים, וכל טוקן קלט מחויב", "כי streaming יקר", "זה לא נכון"],
    a: 1,
    e: "כל טוקן קלט מחויב ומעובד. לכן מקצרים הקשר, משתמשים ב-caching ושולפים רק קטעים רלוונטיים.",
  },
];

export const PHASE0_EXERCISES: Exercise[] = [
  {
    id: "ml-cosine",
    phase: 0,
    title: "חיפוש סמנטי עם numpy",
    difficulty: 1,
    mode: "run",
    packages: ["numpy"],
    task: "ממשו `cosine_matrix(a, b)` שמחזירה מטריצת דמיון בין כל שורה ב-a לכל שורה ב-b, ו-`top_k(query, docs, k)` שמחזירה את האינדקסים של k המסמכים הקרובים ביותר, מהקרוב לרחוק. בלי לולאות Python על השורות.",
    hints: [
      "נרמלו כל שורה: `x / np.linalg.norm(x, axis=1, keepdims=True)`.",
      "אחרי נרמול, מטריצת הדמיון היא `a_n @ b_n.T`.",
      "`np.argsort(-scores)[:k]` נותן את האינדקסים מהגבוה לנמוך.",
    ],
    starter: `import numpy as np

def cosine_matrix(a: np.ndarray, b: np.ndarray) -> np.ndarray:
    """a: (n, d), b: (m, d) -> (n, m) cosine similarities"""
    # TODO
    ...

def top_k(query: np.ndarray, docs: np.ndarray, k: int = 3) -> list[int]:
    """query: (d,), docs: (m, d) -> indices of the k most similar docs, best first"""
    # TODO
    ...
`,
    tests: `import numpy as np

def test_shape():
    a = np.random.rand(4, 8); b = np.random.rand(6, 8)
    assert cosine_matrix(a, b).shape == (4, 6), "הצורה צריכה להיות (n, m)"

def test_identical_vectors_score_one():
    a = np.array([[3.0, 4.0]])
    assert abs(cosine_matrix(a, a)[0, 0] - 1.0) < 1e-9, "וקטור מול עצמו צריך לתת 1"

def test_orthogonal_is_zero():
    assert abs(cosine_matrix(np.array([[1.0, 0]]), np.array([[0, 2.0]]))[0, 0]) < 1e-9

def test_scale_invariant():
    a = np.array([[1.0, 2.0]]); b = np.array([[10.0, 20.0]])
    assert abs(cosine_matrix(a, b)[0, 0] - 1.0) < 1e-9, "cosine לא אמורה להיות תלויה באורך הווקטור"

def test_top_k_order():
    docs = np.array([[1, 0], [0.7, 0.7], [0, 1], [0.9, 0.1]], dtype=float)
    assert list(top_k(np.array([1.0, 0.0]), docs, k=3)) == [0, 3, 1]
`,
    solution: `import numpy as np

def cosine_matrix(a, b):
    a_n = a / np.linalg.norm(a, axis=1, keepdims=True)
    b_n = b / np.linalg.norm(b, axis=1, keepdims=True)
    return a_n @ b_n.T

def top_k(query, docs, k=3):
    scores = cosine_matrix(query[None, :], docs)[0]
    return [int(i) for i in np.argsort(-scores)[:k]]
`,
  },
  {
    id: "ml-metrics",
    phase: 0,
    title: "Precision, Recall ו-F1 מאפס",
    difficulty: 1,
    mode: "run",
    task: "ממשו `classification_metrics(y_true, y_pred, positive)` שמחזירה dict עם precision, recall, f1 ו-confusion (dict עם tp, fp, fn, tn). טפלו בחלוקה באפס (החזירו 0.0). בלי sklearn.",
    hints: ["עברו על הזוגות עם `zip(y_true, y_pred)` וספרו ארבעה מונים.", "F1 = 2·P·R / (P + R), ואם P + R = 0 אז 0."],
    starter: `def classification_metrics(y_true: list, y_pred: list, positive) -> dict:
    # TODO: count tp, fp, fn, tn
    ...
`,
    tests: `def test_basic():
    m = classification_metrics([1, 1, 0, 0, 1], [1, 0, 0, 1, 1], positive=1)
    assert m["confusion"] == {"tp": 2, "fp": 1, "fn": 1, "tn": 1}, f"confusion שגוי: {m['confusion']}"
    assert abs(m["precision"] - 2/3) < 1e-9 and abs(m["recall"] - 2/3) < 1e-9

def test_f1():
    m = classification_metrics(["a", "a", "b"], ["a", "b", "b"], positive="a")
    assert abs(m["f1"] - (2 * 1.0 * 0.5 / 1.5)) < 1e-9

def test_no_positive_predictions():
    m = classification_metrics([1, 0, 0], [0, 0, 0], positive=1)
    assert m["precision"] == 0.0 and m["recall"] == 0.0 and m["f1"] == 0.0, "חלוקה באפס צריכה להחזיר 0.0"

def test_string_labels():
    m = classification_metrics(["urgent", "normal"], ["urgent", "urgent"], positive="urgent")
    assert m["confusion"]["fp"] == 1 and m["recall"] == 1.0
`,
    solution: `def classification_metrics(y_true, y_pred, positive):
    c = {"tp": 0, "fp": 0, "fn": 0, "tn": 0}
    for t, p in zip(y_true, y_pred):
        if p == positive:
            c["tp" if t == positive else "fp"] += 1
        else:
            c["fn" if t == positive else "tn"] += 1
    precision = c["tp"] / (c["tp"] + c["fp"]) if c["tp"] + c["fp"] else 0.0
    recall = c["tp"] / (c["tp"] + c["fn"]) if c["tp"] + c["fn"] else 0.0
    f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0.0
    return {"precision": precision, "recall": recall, "f1": f1, "confusion": c}
`,
  },
  {
    id: "ml-pandas",
    phase: 0,
    title: "ניתוח לוג פניות עם pandas",
    difficulty: 2,
    mode: "run",
    packages: ["pandas"],
    task: "קיבלתם DataFrame של פניות עם העמודות category, tokens_in, tokens_out ו-resolved. ממשו `summarize(df, price_in, price_out)` שמחזירה DataFrame עם שורה לכל קטגוריה (אינדקס = category) והעמודות: count, resolve_rate (0–1), avg_cost (דולר לפנייה, המחיר הוא $ למיליון טוקנים). מיינו לפי count בסדר יורד. שורות עם category חסר מתעלמים מהן.",
    hints: [
      "התחילו ב-`df.dropna(subset=['category'])`.",
      "חשבו עמודת cost לפני ה-groupby: `tokens_in * price_in / 1e6 + ...`.",
      "`groupby('category').agg(count=('cost', 'size'), resolve_rate=('resolved', 'mean'), avg_cost=('cost', 'mean'))`.",
    ],
    starter: `import pandas as pd

def summarize(df: pd.DataFrame, price_in: float, price_out: float) -> pd.DataFrame:
    # TODO
    ...
`,
    tests: `import pandas as pd

DF = pd.DataFrame({
    "category": ["billing", "billing", "tech", None, "tech", "tech"],
    "tokens_in": [1000, 3000, 2000, 500, 2000, 2000],
    "tokens_out": [500, 500, 1000, 100, 1000, 1000],
    "resolved": [True, False, True, True, True, False],
})

def test_columns_and_index():
    r = summarize(DF, 4.0, 20.0)
    assert list(r.columns) == ["count", "resolve_rate", "avg_cost"], f"עמודות: {list(r.columns)}"
    assert set(r.index) == {"billing", "tech"}, "שורה עם category חסר צריכה להיעלם"

def test_sorted_by_count():
    assert list(summarize(DF, 4.0, 20.0).index) == ["tech", "billing"]

def test_values():
    r = summarize(DF, 4.0, 20.0)
    assert abs(r.loc["billing", "resolve_rate"] - 0.5) < 1e-9
    # billing: (1000*4 + 500*20)/1e6 = 0.014 ; (3000*4 + 500*20)/1e6 = 0.022 -> mean 0.018
    assert abs(r.loc["billing", "avg_cost"] - 0.018) < 1e-9, f"avg_cost: {r.loc['billing', 'avg_cost']}"
`,
    solution: `import pandas as pd

def summarize(df, price_in, price_out):
    d = df.dropna(subset=["category"]).copy()
    d["cost"] = d["tokens_in"] * price_in / 1e6 + d["tokens_out"] * price_out / 1e6
    out = d.groupby("category").agg(
        count=("cost", "size"),
        resolve_rate=("resolved", "mean"),
        avg_cost=("cost", "mean"),
    )
    return out.sort_values("count", ascending=False)
`,
  },
  {
    id: "ml-baseline",
    phase: 0,
    title: "Baseline לסיווג טקסט עם scikit-learn",
    difficulty: 2,
    mode: "run",
    packages: ["scikit-learn"],
    task: "בנו `train_baseline(texts, labels)` שמחזירה Pipeline של TF-IDF + LogisticRegression מאומן, ו-`evaluate(model, texts, labels)` שמחזירה macro-F1. ה-baseline הזה הוא מה שכל פתרון LLM צריך לנצח.",
    hints: [
      "`from sklearn.pipeline import make_pipeline`.",
      "`TfidfVectorizer(analyzer='char_wb', ngram_range=(2, 4))` עובד טוב בעברית, שבה תחיליות מחוברות למילה.",
      "`f1_score(y_true, y_pred, average='macro')`.",
    ],
    starter: `from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score
from sklearn.pipeline import make_pipeline

def train_baseline(texts: list[str], labels: list[str]):
    # TODO
    ...

def evaluate(model, texts: list[str], labels: list[str]) -> float:
    # TODO: macro F1
    ...
`,
    tests: `TRAIN = [
    ("חויבתי פעמיים החודש", "billing"), ("החשבונית גבוהה מדי", "billing"), ("רוצה החזר כספי על החיוב", "billing"),
    ("לא מצליח להתחבר לאפליקציה", "tech"), ("האתר קורס כשאני משלם", "tech"), ("שגיאה בהתקנה של התוכנה", "tech"),
    ("איך משנים סיסמה לחשבון", "account"), ("רוצה לעדכן כתובת מייל בחשבון", "account"), ("למחוק את החשבון שלי", "account"),
    ("חיוב כפול בכרטיס האשראי", "billing"), ("האפליקציה לא נפתחת אחרי עדכון", "tech"), ("שכחתי את שם המשתמש לחשבון", "account"),
]
TEST = [("קיבלתי חיוב כפול", "billing"), ("האפליקציה קורסת", "tech"), ("לשנות סיסמה", "account")]

def test_returns_fitted_model():
    m = train_baseline([t for t, _ in TRAIN], [l for _, l in TRAIN])
    assert hasattr(m, "predict"), "train_baseline צריכה להחזיר מודל מאומן"

def test_learns_training_data():
    m = train_baseline([t for t, _ in TRAIN], [l for _, l in TRAIN])
    assert evaluate(m, [t for t, _ in TRAIN], [l for _, l in TRAIN]) > 0.9

def test_generalises():
    m = train_baseline([t for t, _ in TRAIN], [l for _, l in TRAIN])
    score = evaluate(m, [t for t, _ in TEST], [l for _, l in TEST])
    assert score >= 0.6, f"macro-F1 על test: {score:.2f}. נסו n-grams של תווים"
`,
    solution: `from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score
from sklearn.pipeline import make_pipeline

def train_baseline(texts, labels):
    model = make_pipeline(
        TfidfVectorizer(analyzer="char_wb", ngram_range=(2, 4)),
        LogisticRegression(max_iter=1000),
    )
    return model.fit(texts, labels)

def evaluate(model, texts, labels):
    return f1_score(labels, model.predict(texts), average="macro")
`,
  },
];

export const PHASE0_PROJECT: Project = {
  id: "ml-ticket-baseline",
  kind: "ml",
  phase: 0,
  title: "Baseline לסיווג פניות + דוח השוואה",
  timebox: "4–6 שעות",
  description: "לפני שבונים את שכבה 1 של הפרויקט הראשי, בונים את קו הבסיס שהיא צריכה לנצח. זה גם הנתון הראשון שתציגו ללקוח.",
  items: [
    "200–500 פניות (אמיתיות מלקוח, או סינתטיות שיצרתם עם LLM ועברתם עליהן ידנית) עם 4–6 קטגוריות",
    "חלוקה ל-train/test עם stratify, ושמירת ה-test בצד",
    "Baseline: מילות מפתח, ואחריו TF-IDF + רגרסיה לוגיסטית",
    "classification_report ו-confusion matrix, וניתוח של 10 שגיאות",
    "עמוד README: מה המדד שבחרתם ולמה (מחיר הטעות), ומה ה-LLM יצטרך להשיג כדי להצדיק את עלותו",
  ],
  done: "יש מספר אחד ברור (למשל macro-F1 = 0.78 על test של 100 פניות) שאליו תשוו את שכבה 1, ואתם יודעים להסביר אילו קטגוריות מתבלבלות ולמה.",
};
