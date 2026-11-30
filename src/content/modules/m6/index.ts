import type { Module } from "../../types";
import { L1_SERVICE } from "./l1-service";
import { L2_DOCKER } from "./l2-docker";
import { L3_AWS } from "./l3-aws";
import { L4_AZURE_GCP } from "./l4-azure-gcp";
import { L5_CICD } from "./l5-cicd";

export const M6: Module = {
  id: "cloud",
  number: 6,
  title: "ענן ופריסה לייצור",
  description:
    "איך מערכת AI הופכת לשירות שרץ בארגון: FastAPI עם streaming ואימות, Docker, שירותי ה-AI של AWS, המקבילות ב-Azure וב-Google, ו-CI/CD עם תשתית כקוד.",
  lessons: [L1_SERVICE, L2_DOCKER, L3_AWS, L4_AZURE_GCP, L5_CICD],
  project: {
    title: "פרויקט: מסמך ארכיטקטורה לפריסה",
    brief:
      "רשת קופות חולים קטנה אישרה פיילוט של עוזר AI לנציגי המוקד (RAG על נהלים + כלי לבדיקת זכאות מבוטח). הם עובדים עם Azure ו-Office 365, דורשים שהנתונים יישארו באזור מאושר, ואין להם צוות DevOps: יש מפתח אחד מצדם ואתם. בפיילוט 40 נציגים, ואם יצליח – 400.",
    deliverables: [
      "תרשים (או תיאור) של הארכיטקטורה: כל רכיב, השירות בענן, ואיך הם מתחברים",
      "אימות והרשאות: איך נציג מתחבר, איך נגזרות ההרשאות ל-RAG ולכלי הזכאות, ואיך השירות ניגש למודל ולסודות",
      "פריסה: איך השירות ארוז ואיפה רץ, ואיך יגדל מ-40 ל-400",
      "CI/CD: הצינור מ-PR לייצור, כולל evals, סביבות, סודות ו-rollback",
      "תפעול: לוגים, מדדים והתראות, ומה מפתח אחד יכול לתחזק בפועל",
    ],
    rubric: [
      "ארכיטקטורה שלמה ומתאימה ל-Azure (Container Apps / Foundry / AI Search / Key Vault / Managed Identity)",
      "אימות דרך Entra ID והרשאות שנגזרות מהזהות, לא מהצ'אט",
      "פריסה ב-container עם סקיילינג מוגדר",
      "צינור CI/CD עם evals, סביבות, OIDC וסודות מנוהלים, ו-rollback",
      "תפעול שמתאים לצוות קטן (שירותים מנוהלים, התראות ממוקדות)",
    ],
    tips: ['"אין צוות DevOps": כל שירות שתוסיפו – מי יתחזק אותו?', "מידע רפואי: איפה הוא זורם, ומה נשמר בלוגים?"],
  },
};
