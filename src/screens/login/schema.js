import { z } from "zod";
import i18n from "@/i18n";

// رسائل الأخطاء تُقرأ وقت التحقق حتى تتبع اللغة الحالية
export const phoneSchema = () =>
  z.string().regex(/^07\d{9}$/, { message: i18n.t("login.errors.phone") });

export const codeSchema = () =>
  z.string().regex(/^\d{4}$/, { message: i18n.t("login.errors.code") });

export const firstError = (result) =>
  result.success ? null : result.error.issues[0].message;
