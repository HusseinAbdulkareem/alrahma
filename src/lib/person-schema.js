import { z } from "zod";
import i18n from "@/i18n";
import { today } from "@/lib/dates";

export const EMPTY_BIRTH = { day: "", month: "", year: "" };

// يوم/شهر/سنة → تاريخ ISO، أو undefined إذا غير صحيح أو بالمستقبل
export function birthToISO({ day, month, year }) {
  const d = Number(day);
  const m = Number(month);
  const y = Number(year);
  if (!d || !m || year.length !== 4 || y < 1900) return undefined;
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return undefined;
  const iso = `${year}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  return iso > today() ? undefined : iso;
}

// رسائل الأخطاء تُقرأ وقت التحقق حتى تتبع اللغة الحالية
export const personFields = () => ({
  name: z.string().trim().min(3, { message: i18n.t("family.errors.name") }),
  gender: z.enum(["male", "female"], { message: i18n.t("family.errors.gender") }),
  birthDate: z.string({ message: i18n.t("family.errors.birth") }),
});

// يرجع { data } أو { errors } بأول رسالة لكل حقل
export function validate(schema, input) {
  const result = schema.safeParse(input);
  if (result.success) return { data: result.data, errors: {} };
  const errors = {};
  for (const issue of result.error.issues) errors[issue.path[0]] ??= issue.message;
  return { data: null, errors };
}
