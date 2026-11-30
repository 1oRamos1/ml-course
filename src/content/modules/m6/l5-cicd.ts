import type { Lesson } from "../../types";

export const L5_CICD: Lesson = {
  id: "cicd-iac",
  title: "CI/CD ותשתית כקוד: מ-Pull Request לייצור",
  minutes: 25,
  goal: "להבין צינור מלא מבדיקות ועד פריסה, לקרוא workflow של GitHub Actions, ולהכיר תשתית כקוד (Terraform, CDK).",
  blocks: [
    { type: "h", text: 'למה לא "להעלות ידנית"' },
    {
      type: "p",
      text: 'פריסה ידנית ("התחברתי לשרת והעתקתי את הקבצים") עובדת פעם אחת, ונשברת בפעם העשירית: מישהו שכח שלב, גרסה לא נכונה עלתה, אף אחד לא יודע מה רץ עכשיו. **CI/CD** הופך את זה לתהליך אוטומטי וחוזר: **CI** (Continuous Integration) בודק כל שינוי; **CD** (Continuous Delivery/Deployment) פורס אותו באותה דרך בדיוק, בכל פעם.',
    },
    {
      type: "flow",
      steps: ["Pull Request", "בדיקות קוד", "Evals", "בניית image", "פריסה לסביבת בדיקה (staging)", "אישור", "פריסה לייצור"],
    },

    { type: "h", text: "קריאת קוד: workflow מלא" },
    {
      type: "walkthrough",
      lang: "yaml",
      code: `name: deploy
on:
  push:
    branches: [main]

permissions:
  id-token: write
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: pip install -r requirements.txt
      - run: pytest -q
      - run: python evals/run.py --min-score 0.95
        env:
          ANTHROPIC_API_KEY: \${{ secrets.ANTHROPIC_API_KEY }}

  deploy:
    needs: test
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v4
      - uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::123456789012:role/github-deploy
          aws-region: eu-central-1
      - run: ./scripts/build_and_push.sh \${{ github.sha }}
      - run: ./scripts/deploy.sh \${{ github.sha }}`,
      steps: [
        { lines: "2–4", text: "רץ בכל פעם שמשהו נכנס לענף `main` (אחרי שה-PR אושר ומוזג)." },
        { lines: "6–8", text: "הרשאות מינימליות ל-workflow עצמו. `id-token: write` מאפשר התחברות לענן בלי מפתחות קבועים (שורה 27)." },
        { lines: "11–19", text: "שלב הבדיקה: בדיקות קוד, ואז evals עם סף. אם אחד נכשל, הפריסה לא קורית." },
        { lines: "22", text: "`needs: test` – הפריסה רצה רק אם הבדיקות עברו." },
        { lines: "24", text: "`environment: production` – סביבה מוגנת ב-GitHub: אפשר לדרוש אישור ידני של אדם לפני שהשלב רץ, ולשמור לה סודות נפרדים." },
        { lines: "26–29", text: "התחברות ל-AWS דרך **OIDC**: GitHub מקבל הרשאה זמנית ל-role מסוים, בלי מפתח AWS ששמור כסוד. זו הדרך המומלצת היום." },
        {
          lines: "30–31",
          text: "בונים image ומתייגים אותו ב-hash של ה-commit (`github.sha`), ופורסים אותו. כך תמיד יודעים בדיוק איזו גרסה רצה, ואפשר לחזור לגרסה קודמת לפי התג.",
        },
      ],
    },
    {
      type: "callout",
      tone: "warn",
      title: "סודות ב-CI",
      text: "סודות נשמרים ב-secrets של GitHub (או בענן), לא בקוד ולא בקובץ ה-workflow. הם לא מודפסים ללוג. ולגישה לענן עדיף OIDC (הרשאה זמנית) על פני מפתח קבוע. סוכני קוד כותבים לפעמים `echo $SECRET` לדיבאג; זה דולף ללוג.",
    },

    { type: "h", text: "סביבות" },
    {
      type: "table",
      headers: ["סביבה", "מה זה", "מה בה"],
      rows: [
        ["Development", "מקומית אצל המפתח (docker compose)", "נתוני דוגמה, מפתחות פיתוח"],
        ["Staging", "עותק של ייצור, לבדיקות לפני עלייה", "נתונים דמויי-אמת (בלי מידע אישי אמיתי), אותה תשתית כמו ייצור"],
        ["Production", "מה שהמשתמשים רואים", "נתונים אמיתיים, הרשאות מחמירות, אישור לפריסה"],
      ],
    },
    {
      type: "p",
      text: '**Rollback (חזרה לאחור):** כשגרסה חדשה מתנהגת רע, חוזרים לקודמת בדקה, בלי לתקן תחת לחץ. זה אפשרי רק אם כל גרסה מתויגת ונשמרת. במערכות AI, "גרסה" כוללת לא רק קוד: גם ההנחיות, המודל, וגרסת המאגר.',
    },

    { type: "h", text: "תשתית כקוד (IaC)" },
    {
      type: "p",
      text: "במקום ליצור שירותים בענן בלחיצות במסוף, מגדירים אותם **בקוד**: איזה שירות, כמה זיכרון, אילו הרשאות, איזו רשת. **Terraform** (עובד עם כל העננים) ו-**AWS CDK** (מגדירים תשתית AWS ב-TypeScript/Python) הם הנפוצים; ב-Azure יש גם Bicep. היתרונות: אפשר ליצור את אותה סביבה שוב (staging זהה לייצור), לסקור שינויים בתשתית כמו קוד, ולדעת בדיוק מה קיים.",
    },
    {
      type: "walkthrough",
      lang: "hcl",
      caption: "קטע Terraform: סוד ו-role עם הרשאה מינימלית לקרוא אותו.",
      code: `resource "aws_secretsmanager_secret" "db" {
  name = "rag-db-prod"
}

resource "aws_iam_role_policy" "api_read_db_secret" {
  role = aws_iam_role.api.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = ["secretsmanager:GetSecretValue"]
      Resource = aws_secretsmanager_secret.db.arn
    }]
  })
}`,
      steps: [
        { lines: "1–3", text: "מגדירים סוד בשם rag-db-prod. הערך עצמו לא נכתב כאן (הוא מוזן בנפרד), רק ההגדרה." },
        { lines: "5–7", text: "מדיניות הרשאות שמוצמדת ל-role של שירות ה-API." },
        {
          lines: "9–13",
          text: "מותר רק לקרוא את הסוד הזה. ה-ARN נלקח מהמשאב שהוגדר למעלה, כך שאין טעויות הקלדה. מי שסוקר את הקוד רואה בדיוק איזו הרשאה נוספה.",
        },
      ],
    },
    {
      type: "callout",
      tone: "tip",
      title: "מה צריך לדעת",
      text: "בתפקיד הזה לא תמיד תכתבו Terraform בעצמכם, אבל תצטרכו: לקרוא שינוי ולהבין מה הוא עושה, לבקש מסוכן קוד או מצוות DevOps את מה שהפתרון צריך, ולזהות הרשאות רחבות מדי או סוד שנכתב בקוד.",
    },
  ],
  takeaways: [
    "CI בודק כל שינוי; CD פורס באותה דרך בכל פעם. בלי פריסות ידניות.",
    "צינור טיפוסי: בדיקות קוד → evals → בניית image → staging → אישור → ייצור.",
    "סודות ב-secrets, לא מודפסים; התחברות לענן ב-OIDC במקום מפתח קבוע; סביבת ייצור מוגנת עם אישור.",
    "כל גרסה מתויגת (hash של commit) כדי שאפשר יהיה לחזור אחורה; ב-AI גם הנחיות, מודל ומאגר הם חלק מהגרסה.",
    "תשתית כקוד (Terraform, CDK, Bicep): סביבות זהות, שינויים נסקרים, וידוע מה קיים.",
  ],
  quiz: [
    {
      topic: "concepts",
      q: "מה ההבדל בין CI ל-CD?",
      options: ["אין הבדל", "CI בודק כל שינוי אוטומטית; CD פורס אותו באופן אוטומטי וחוזר", "CI רק בענן", "CD רק לבדיקות"],
      answer: 1,
      explain: "שני חלקים של אותו צינור.",
    },
    {
      topic: "code",
      q: "בקובץ ה-workflow, למה `needs: test` בשלב ה-deploy?",
      code: `deploy:
  needs: test`,
      options: ["כדי לרוץ במקביל", "כדי שהפריסה תרוץ רק אם הבדיקות (כולל evals) עברו", "כדי לבדוק אחרי הפריסה", "אין משמעות"],
      answer: 1,
      explain: "כך שינוי שנכשל בבדיקות לא מגיע לייצור.",
    },
    {
      topic: "security",
      q: "מה היתרון של התחברות לענן ב-OIDC מ-GitHub Actions?",
      options: ["מהיר יותר", "GitHub מקבל הרשאה זמנית ל-role מסוים, בלי מפתח ענן קבוע שנשמר כסוד ועלול לדלוף", "זול יותר", "אין יתרון"],
      answer: 1,
      explain: "אין מפתח קבוע = אין מה לדלוף.",
    },
    {
      topic: "architecture",
      q: "למה מתייגים את ה-image ב-hash של ה-commit?",
      options: ["לעיצוב", "כדי לדעת בדיוק איזו גרסה רצה, ולחזור לגרסה קודמת לפי התג", "כי חובה", "כדי שיהיה קצר"],
      answer: 1,
      explain: "תיוג ברור מאפשר rollback ומעקב.",
    },
    {
      topic: "architecture",
      q: 'במערכת AI, מה צריך להיות חלק מ"גרסה" כדי שאפשר יהיה לחזור אחורה?',
      options: ["רק הקוד", "הקוד, ההנחיות, הגדרת המודל וגרסת המאגר", "רק ההנחיות", "רק המודל"],
      answer: 1,
      explain: "כל אחד מאלה יכול לשנות התנהגות. חזרה לאחור צריכה את כולם.",
    },
    {
      topic: "security",
      q: 'סוכן קוד הוסיף ל-workflow את השורה `run: echo "key is $ANTHROPIC_API_KEY"` לדיבאג. מה הבעיה?',
      options: ["אין בעיה", "הסוד עלול להופיע בלוג של ה-CI, שנגיש לאנשים רבים", "השורה לא תרוץ", "זה מאט"],
      answer: 1,
      explain: "GitHub מנסה להסתיר סודות בלוג, אבל לא תמיד מצליח (למשל אם הסוד עבר עיבוד). לא מדפיסים סודות.",
    },
    {
      topic: "architecture",
      q: "מה היתרון של תשתית כקוד (Terraform) על הגדרה בלחיצות במסוף?",
      options: ["אין יתרון", "אפשר ליצור סביבות זהות, לסקור שינויים כמו קוד, ולדעת בדיוק מה קיים", "זה מהיר יותר בפעם הראשונה", "זה זול יותר"],
      answer: 1,
      explain: "חזרתיות ושקיפות.",
    },
    {
      topic: "architecture",
      q: "למה staging צריך להיות זהה לייצור בתשתית, אבל בלי מידע אישי אמיתי?",
      options: ["כדי לחסוך", "כדי שבדיקות שם ישקפו את הייצור, בלי לחשוף נתונים אמיתיים לצוות ולבדיקות", "כי חובה", "אין סיבה"],
      answer: 1,
      explain: "בדיקה אמינה ושמירה על פרטיות.",
    },
  ],
  practice: [
    {
      id: "review-workflow",
      kind: "review",
      title: "Code review: צינור פריסה",
      scenario: "סוכן קוד כתב workflow לפריסת שירות ה-RAG לייצור.",
      artifactLabel: "ה-workflow",
      lang: "yaml",
      artifact: `name: deploy
on: push

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: echo "AWS key: \${{ secrets.AWS_SECRET_ACCESS_KEY }}"
      - run: docker build -t rag:latest .
      - run: ./deploy.sh rag:latest
        env:
          AWS_ACCESS_KEY_ID: \${{ secrets.AWS_ACCESS_KEY_ID }}
          AWS_SECRET_ACCESS_KEY: \${{ secrets.AWS_SECRET_ACCESS_KEY }}`,
      prompt: "מה הבעיות בצינור? מה הייתם מוסיפים או משנים?",
      issues: [
        "רץ על כל push לכל ענף, ופורס ישר לייצור. צריך לפרוס רק מ-main, ולייצור דרך סביבה מוגנת עם אישור.",
        "אין שום בדיקות ואין evals לפני פריסה.",
        "השורה שמדפיסה את מפתח ה-AWS עלולה להדליף אותו ללוג.",
        "מפתחות AWS קבועים במקום OIDC עם role זמני ומוגבל.",
        "תג `latest` במקום hash של commit: אי אפשר לדעת מה רץ ואי אפשר לחזור לגרסה קודמת בקלות. ואין staging.",
      ],
    },
    {
      id: "predict-pipeline",
      kind: "predict",
      title: "קריאת קוד: עד איפה הצינור הגיע?",
      scenario: "סימולציה של צינור: כל שלב רץ רק אם השלבים שלפניו עברו.",
      lang: "python",
      runnable: true,
      code: `stages = [
    ("unit tests", lambda: True),
    ("evals",      lambda: 0.93 >= 0.95),
    ("build",      lambda: True),
    ("deploy",     lambda: True),
]

ran = []
for name, run in stages:
    ok = run()
    ran.append(f"{name}:{'ok' if ok else 'FAILED'}")
    if not ok:
        break
print(ran)`,
      question: "מה יודפס?",
      options: [
        "['unit tests:ok', 'evals:FAILED']",
        "['unit tests:ok', 'evals:FAILED', 'build:ok', 'deploy:ok']",
        "['unit tests:ok', 'evals:ok', 'build:ok', 'deploy:ok']",
        "['evals:FAILED']",
      ],
      answer: 0,
      explain: "ה-evals קיבלו 0.93, מתחת לסף 0.95, ולכן הצינור נעצר. הבנייה והפריסה לא רצות, והגרסה הקודמת נשארת בייצור. זה בדיוק מה שאמור לקרות.",
    },
    {
      id: "design-pipeline",
      kind: "design",
      title: "לתכנן צינור",
      scenario:
        "צוות בונה בוט ללקוחות של חברת אשראי, על Azure. הם משנים קוד והנחיות כמה פעמים בשבוע, ומעדכנים את מאגר ה-RAG פעם בשבוע. כרגע מפרסים ידנית, ובחודש שעבר עלתה בטעות גרסה עם הנחיה ישנה.",
      prompt: "תכננו את הצינור: שלבים, סביבות, מה חוסם, איך מטפלים בסודות, איך פורסים עדכון מאגר, ואיך חוזרים אחורה.",
      rubric: [
        "על PR: בדיקות קוד + evals (סט מהיר); על main: סט מלא, בנייה, staging",
        "סביבת ייצור מוגנת עם אישור אנושי",
        "הנחיות בריפו כחלק מהגרסה; image מתויג ב-commit",
        "סודות ב-Key Vault/secrets, התחברות ב-OIDC/Managed Identity",
        "עדכון מאגר כתהליך נפרד שעובר evals לפני החלפה, ו-rollback לקוד ולמאגר",
      ],
      sample:
        "על כל PR: בדיקות קוד ו-evals מהירים (150 מקרים); ההנחיות נמצאות בריפו, כך שכל שינוי בהן עובר אותו מסלול. על מיזוג ל-main: סט evals מלא, בניית image מתויג ב-hash של ה-commit, פריסה ל-staging ב-Azure Container Apps, ובדיקות קצרות שם. ייצור: סביבה מוגנת ב-GitHub עם אישור של ראש הצוות; פריסה הדרגתית (חלק מהתנועה קודם). סודות: Key Vault; ה-workflow מתחבר ל-Azure ב-OIDC, והשירות משתמש ב-Managed Identity. עדכון מאגר: תהליך שבועי שבונה אינדקס חדש לצד הישן, מריץ עליו את סט ה-evals, ורק אם עבר מעביר את השירות לאינדקס החדש. Rollback: חזרה ל-image הקודם (לפי התג), והאינדקס הקודם נשמר שבוע. כך גרסה עם הנחיה ישנה לא יכולה לעלות, כי ההנחיה היא חלק מה-commit שנבדק.",
    },
  ],
};
