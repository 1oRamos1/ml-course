# מסלול AI Solutions Engineer

אפליקציית web ללימוד ML ו-AI, מהיסודות ועד מוכנות לראיון לתפקיד AI Solutions Engineer: לימוד, תרגול, תרגילי קוד ופרויקטים, עם משוב מובנה מ-Claude.

## איך הקורס בנוי

קורס → מודולים → שיעורים. כל שיעור עובר שלושה שלבים:

1. **הסבר** מסודר ומפורט: מה זה, איך זה עובד, דוגמאות, טבלאות השוואה, וקוד שמוסבר שורה אחרי שורה.
2. **שאלות חזרה** על החומר, עם הסבר אחרי כל תשובה.
3. **תרגול מעשי** שמתמקד בהבנה ובבקרה, לא בכתיבת קוד מאפס:
   - **קריאת קוד:** מה הקוד עושה או ידפיס (אפשר להריץ ולבדוק בדפדפן).
   - **בקרה על עבודה של AI:** קוד, הנחיה או מסמך ש-AI הפיק. מוצאים מה שגוי או מסוכן ומה לבקש במקום.
   - **תכנון:** הנחיה, תשובה ללקוח, החלטה.

בסוף כל מודול יש **פרויקט סיום** קטן: תכנון, אפיון או ביקורת, עם משוב מ-Claude לפי קריטריונים. בנוסף יש **סימולציית ראיון** שבה Claude מראיין ושואל שאלות המשך.

| מודול | סטטוס |
| --- | --- |
| 1. איך AI עובד | מוכן |
| 2. עבודה עם מודלים דרך API | מוכן |
| 3. RAG | בכתיבה |
| 4. סוכנים וכלים | בכתיבה |
| 5. איכות ובקרה: Evals | בכתיבה |
| 6. עבודה עם סוכני קוד | בכתיבה |
| 7. פתרונות מול לקוח | בכתיבה |

התוכן נמצא ב-`src/content/modules/`, מודול לקובץ. המבנה מוגדר ב-`src/content/types.ts`, ו-`src/content/course.test.ts` בודק שהתוכן תקין.

## האתר

האתר רץ ב-GitHub Pages: **https://1oramos1.github.io/ml-course/**

כל push ל-`main` או לענף `claude/modest-maxwell-cyz344` מריץ את `.github/workflows/pages.yml`: בדיקות, build סטטי ופריסה.

הפעלה חד-פעמית (ב-GitHub):
1. **Settings ← Pages ← Build and deployment ← Source: GitHub Actions.**
2. בחשבון GitHub חינמי, Pages עובד רק בריפו ציבורי (Settings ← General ← Change visibility). בחשבון Pro אפשר להשאיר אותו פרטי, אבל האתר עצמו יהיה ציבורי.

## מפתח API ומשוב

האתר סטטי ואין לו שרת, ולכן הקריאות ל-Claude יוצאות ישירות מהדפדפן עם מפתח API שלכם. מזינים אותו פעם אחת בעמוד **הגדרות** (`/settings`). המפתח נשמר רק ב-localStorage של הדפדפן ונשלח רק ל-api.anthropic.com, ולא נמצא באתר או בריפו. בלי מפתח הכל עובד חוץ מהמשוב, הרמזים מ-Claude והראיון.

מומלץ להגדיר למפתח מגבלת הוצאה חודשית בקונסולה של Anthropic, ולא להזין אותו במחשב משותף.

## הרצה מקומית

```bash
npm install
npm run dev        # http://localhost:3000
```

ה-build לייצור הוא export סטטי לתיקייה `out/` (`npm run build`). כדי לבדוק אותו עם הנתיב של Pages: `PAGES_BASE_PATH=/ml-course npm run build`.

## ארכיטקטורה

- **Next.js 16 (App Router) + TypeScript + Tailwind 4**, ממשק בעברית מימין לשמאל, export סטטי ל-GitHub Pages.
- **התקדמות** נשמרת ב-`localStorage` (`src/lib/progress.ts`), עם ייצוא וייבוא לקובץ JSON. אין מסד נתונים.
- **משוב**: `src/lib/api.ts` קורא ל-Claude מהדפדפן דרך `@anthropic-ai/sdk` (עם `dangerouslyAllowBrowser` ומפתח המשתמש) עם Structured Outputs (סכמת Zod ב-`src/lib/feedback-schema.ts`), כך שכל משוב מגיע באותו מבנה: ציון, קריטריונים, חוזקות, בעיות עם תיקון, צעד הבא וזווית לראיון. הנחיית המערכת קבועה ונשמרת ב-prompt cache. גם fallback בצד השרת מופעל, למקרה שהמודל מסרב.
- **Python בדפדפן**: `public/pyodide-worker.js` מריץ קוד מתרגילי קריאת הקוד ב-Web Worker (נטען מ-cdn.jsdelivr.net), עם timeout שעוצר לולאות אינסופיות.
- **תוכן**: `src/content/modules/`, מודול לקובץ, לפי הטיפוסים ב-`src/content/types.ts`.

## פיתוח

```bash
npm run typecheck
npm run lint
npm test          # בדיקת תקינות התוכן
npm run build
```

להוספת שיעור: מוסיפים `Lesson` למודול ב-`src/content/modules/`, עם `blocks` (הסבר), `takeaways`, `quiz` ו-`practice`, ומריצים `npm test`.
