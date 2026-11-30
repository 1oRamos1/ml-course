import type { Exercise } from "./types";

/**
 * Runnable (in-browser, auto-tested) versions of exercises from the prep file, plus two new ones.
 * They replace the review-only versions of the same topic where an id matches.
 */
export const RUNNABLE_EXERCISES: Exercise[] = [
  {
    id: "llm-cost",
    phase: 1,
    title: "מחשבון עלות כפונקציה: cache, batch ועברית",
    difficulty: 1,
    mode: "run",
    task: "ממשו `monthly_cost(...)` שמחזירה עלות חודשית בדולרים. כללים: מחירים הם $ למיליון טוקנים; טוקני הקלט מוכפלים במכפיל העברית; החלק שנקרא מה-cache מחויב ב-10% ממחיר הקלט; פניות שעוברות דרך Batch מקבלות 50% הנחה על כל העלות שלהן; כל פנייה כוללת `calls` קריאות למודל.",
    hints: [
      "חשבו קודם עלות לקריאה אחת: input_cost = tokens_in · hebrew · (cache% · 0.1 + (1 − cache%)) · price_in / 1e6.",
      "עלות לפנייה = עלות לקריאה · calls. אחר כך: requests · cost · (batch% · 0.5 + (1 − batch%)).",
    ],
    starter: `def monthly_cost(requests: int, tokens_in: int, tokens_out: int,
                 price_in: float, price_out: float,
                 hebrew_multiplier: float = 1.0, cache_pct: float = 0.0,
                 batch_pct: float = 0.0, calls: int = 1) -> float:
    """cache_pct and batch_pct are fractions in [0, 1]."""
    # TODO
    ...
`,
    tests: `def close(a, b): return abs(a - b) < 1e-6

def test_simple():
    # 1000 * (1000*4 + 500*20)/1e6 = 14.0
    assert close(monthly_cost(1000, 1000, 500, 4, 20), 14.0)

def test_hebrew_only_affects_input():
    assert close(monthly_cost(1000, 1000, 0, 4, 20, hebrew_multiplier=1.5), 6.0)

def test_cache():
    # half the input from cache: 1000 * 1000 * (0.5*0.1 + 0.5) * 4/1e6 = 2.2
    assert close(monthly_cost(1000, 1000, 0, 4, 20, cache_pct=0.5), 2.2)

def test_batch():
    assert close(monthly_cost(1000, 1000, 500, 4, 20, batch_pct=1.0), 7.0)

def test_agent_calls():
    assert close(monthly_cost(10, 1000, 500, 4, 20, calls=3), 0.42)
`,
    solution: `def monthly_cost(requests, tokens_in, tokens_out, price_in, price_out,
                 hebrew_multiplier=1.0, cache_pct=0.0, batch_pct=0.0, calls=1):
    effective_in = tokens_in * hebrew_multiplier
    input_cost = effective_in * (cache_pct * 0.1 + (1 - cache_pct)) * price_in / 1e6
    output_cost = tokens_out * price_out / 1e6
    per_request = (input_cost + output_cost) * calls
    return requests * per_request * (batch_pct * 0.5 + (1 - batch_pct))
`,
  },
  {
    id: "rag-scratch",
    phase: 2,
    title: "RAG מאפס: chunking, cosine ו-RRF",
    difficulty: 2,
    mode: "run",
    packages: ["numpy"],
    task: "בלי ספריות RAG: (1) `chunk(text, max_chars, overlap)` מחלקת לפי כותרות (`# `) ושורות ריקות, אורזת חלקים עד max_chars, ומעבירה את overlap התווים האחרונים לקטע הבא. (2) `keyword_top_k(query, chunks, k)` מדרגת לפי ספירת מופעי מילות השאילתה ומחזירה רק קטעים עם ציון חיובי. (3) `rrf(*rankings, k=60)` ממזגת דירוגים עם Reciprocal Rank Fusion: score += 1/(k + rank), כאשר rank מתחיל ב-1.",
    hints: [
      'פיצול: `re.split(r"\\n(?=#+ )|\\n\\s*\\n", text)` ואז strip וסינון ריקים.',
      "ב-chunk: כשהקטע הבא לא נכנס, דחפו את הנוכחי והתחילו את הבא מ-`cur[-overlap:]`.",
      "ב-RRF: `enumerate(ranking, start=1)` וצברו ב-dict, ואז מיינו לפי הציון בסדר יורד.",
    ],
    starter: `import re

def chunk(text: str, max_chars: int = 1200, overlap: int = 200) -> list[str]:
    # TODO
    ...

def keyword_top_k(query: str, chunks: list[str], k: int = 10) -> list[int]:
    # TODO
    ...

def rrf(*rankings: list[int], k: int = 60) -> list[int]:
    # TODO
    ...
`,
    tests: `DOC = """# החזרים
ניתן לבקש החזר תוך 14 יום מיום הרכישה.

# ביטול מנוי
ביטול מנוי נעשה באזור האישי. הביטול נכנס לתוקף בסוף החודש.

# שעות פעילות
המוקד פתוח בימים א-ה בין 8:00 ל-18:00."""

def test_chunk_respects_max():
    chunks = chunk(DOC, max_chars=80, overlap=10)
    assert len(chunks) >= 3, f"קיבלנו {len(chunks)} קטעים"
    assert all(len(c) <= 80 + 10 + 80 for c in chunks)

def test_chunk_keeps_everything():
    joined = " ".join(chunk(DOC, max_chars=80, overlap=0))
    for word in ["החזר", "ביטול", "18:00"]:
        assert word in joined, f"המילה {word} נעלמה"

def test_overlap_carried():
    chunks = chunk(DOC, max_chars=80, overlap=15)
    assert chunks[0][-15:] in chunks[1], "ה-overlap לא עבר לקטע הבא"

def test_keyword():
    chunks = ["ביטול מנוי באזור האישי", "שעות פעילות", "ביטול עסקה וביטול מנוי"]
    assert keyword_top_k("ביטול מנוי", chunks, k=5) == [2, 0]

def test_rrf():
    fused = rrf([1, 2, 3], [3, 1, 4])
    assert fused[0] == 1, "1 מופיע גבוה בשני הדירוגים ולכן צריך להיות ראשון"
    assert set(fused) == {1, 2, 3, 4}
    assert fused.index(3) < fused.index(2) and fused.index(3) < fused.index(4)
`,
    solution: `import re

def chunk(text, max_chars=1200, overlap=200):
    parts = [p.strip() for p in re.split(r"\\n(?=#+ )|\\n\\s*\\n", text) if p.strip()]
    chunks, cur = [], ""
    for p in parts:
        if len(cur) + len(p) > max_chars and cur:
            chunks.append(cur)
            cur = cur[-overlap:] if overlap else ""
        cur = (cur + "\\n" + p).strip()
    if cur:
        chunks.append(cur)
    return chunks

def keyword_top_k(query, chunks, k=10):
    terms = set(re.findall(r"\\w+", query.lower()))
    scores = [sum(c.lower().count(t) for t in terms) for c in chunks]
    ranked = sorted(range(len(chunks)), key=lambda i: -scores[i])
    return [i for i in ranked[:k] if scores[i] > 0]

def rrf(*rankings, k=60):
    fused = {}
    for ranking in rankings:
        for rank, doc_id in enumerate(ranking, start=1):
            fused[doc_id] = fused.get(doc_id, 0) + 1 / (k + rank)
    return sorted(fused, key=fused.get, reverse=True)
`,
  },
  {
    id: "eval-retrieval",
    phase: 4,
    title: "מדדי שליפה: recall@k ו-MRR",
    difficulty: 1,
    mode: "run",
    task: "כשאיכות RAG נמוכה, קודם בודקים את השליפה. ממשו `recall_at_k(retrieved, relevant, k)` (חלק המסמכים הרלוונטיים שנמצאו ב-k הראשונים) ו-`mrr(results)` כאשר results היא רשימה של זוגות (retrieved, relevant) ו-MRR הוא ממוצע של 1/(מיקום הרלוונטי הראשון), או 0 אם אין.",
    hints: [
      "recall@k = |set(retrieved[:k]) ∩ relevant| / |relevant|.",
      "ל-MRR: `for rank, doc in enumerate(retrieved, start=1)` ועצרו בפעם הראשונה ש-doc רלוונטי.",
    ],
    starter: `def recall_at_k(retrieved: list[str], relevant: set[str], k: int) -> float:
    # TODO
    ...

def mrr(results: list[tuple[list[str], set[str]]]) -> float:
    # TODO
    ...
`,
    tests: `def test_recall():
    assert recall_at_k(["a", "b", "c", "d"], {"b", "d"}, k=2) == 0.5
    assert recall_at_k(["a", "b", "c", "d"], {"b", "d"}, k=4) == 1.0

def test_recall_empty_relevant():
    assert recall_at_k(["a"], set(), k=1) == 0.0, "בלי מסמכים רלוונטיים, החזירו 0.0"

def test_mrr():
    results = [(["x", "a"], {"a"}), (["a", "x"], {"a"}), (["x", "y"], {"a"})]
    assert abs(mrr(results) - (0.5 + 1 + 0) / 3) < 1e-9

def test_mrr_empty():
    assert mrr([]) == 0.0
`,
    solution: `def recall_at_k(retrieved, relevant, k):
    if not relevant:
        return 0.0
    return len(set(retrieved[:k]) & relevant) / len(relevant)

def mrr(results):
    if not results:
        return 0.0
    total = 0.0
    for retrieved, relevant in results:
        for rank, doc in enumerate(retrieved, start=1):
            if doc in relevant:
                total += 1 / rank
                break
    return total / len(results)
`,
  },
  {
    id: "pii-mask",
    phase: 4,
    title: "הסתרת PII ישראלי לפני לוגים",
    difficulty: 2,
    mode: "run",
    task: 'ממשו `mask_pii(text)` שמחליפה מייל ב-[EMAIL], טלפון נייד ישראלי (05X, עם או בלי מקפים/רווחים, או בפורמט +972) ב-[PHONE], ותעודת זהות של 9 ספרות ב-[ID]. מספרים אחרים (מספר הזמנה, סכום) לא נוגעים. בונוס: ת"ז מוסתרת רק אם ספרת הביקורת תקינה.',
    hints: [
      'סדר חשוב: טלפון לפני ת"ז, כי 0501234567 הוא 10 ספרות.',
      'ת"ז: `(?<!\\d)\\d{9}(?!\\d)` כדי לא לתפוס חלק ממספר ארוך יותר.',
      "ספרת ביקורת: הכפילו ספרות לסירוגין ב-1 וב-2, סכמו ספרות של כל מכפלה, והסכום צריך להתחלק ב-10.",
    ],
    starter: `import re

def mask_pii(text: str) -> str:
    # TODO
    ...
`,
    tests: `def test_id_and_phone():
    out = mask_pii("ת.ז. 123456782, טלפון 052-123-4567")
    assert "[ID]" in out and "[PHONE]" in out, out
    assert "123456782" not in out and "4567" not in out

def test_email():
    assert mask_pii("dana.k@example.co.il ביקשה החזר") == "[EMAIL] ביקשה החזר"

def test_intl_phone():
    out = mask_pii("+972 54 765 4321 התקשר")
    assert out.startswith("[PHONE]"), out

def test_untouched():
    assert mask_pii("הזמנה מספר 4471 נשלחה") == "הזמנה מספר 4471 נשלחה"

def test_compact_phone_not_id():
    out = mask_pii("0501234567")
    assert out == "[PHONE]", f"טלפון של 10 ספרות זוהה כ: {out}"
`,
    solution: `import re

PATTERNS = [
    ("EMAIL", re.compile(r"[\\w.+-]+@[\\w-]+\\.[\\w.-]+")),
    ("PHONE", re.compile(r"(?:\\+972[-\\s]?|0)5\\d[-\\s]?\\d{3}[-\\s]?\\d{4}")),
    ("ID", re.compile(r"(?<!\\d)\\d{9}(?!\\d)")),
]

def valid_israeli_id(num: str) -> bool:
    total = 0
    for i, ch in enumerate(num):
        n = int(ch) * (1 if i % 2 == 0 else 2)
        total += n if n < 10 else n - 9
    return total % 10 == 0

def mask_pii(text):
    for label, rx in PATTERNS:
        if label == "ID":
            text = rx.sub(lambda m: "[ID]" if valid_israeli_id(m.group()) else m.group(), text)
        else:
            text = rx.sub(f"[{label}]", text)
    return text
`,
  },
];
