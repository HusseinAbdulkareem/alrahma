import { z } from "zod";
import i18n from "@/i18n";
import { TODAY } from "@/data";

export const RELATIONS = ["son", "daughter", "mother", "father", "wife", "husband", "other"];

// الصلة تحدد الجنس تلقائيًا، وما عدا "فرد آخر" نسأل عن الجنس
export const GENDER_OF = { son: "male", father: "male", husband: "male", daughter: "female", mother: "female", wife: "female" };

// يوم/شهر/سنة → تاريخ ISO، أو null إذا التاريخ غير صحيح أو بالمستقبل
export function toISO({ day, month, year }) {
  const d = Number(day);
  const m = Number(month);
  const y = Number(year);
  if (!d || !m || year.length !== 4 || y < 1900) return null;
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null;
  const iso = `${year}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  return iso > TODAY ? null : iso;
}

// رسائل الأخطاء تُقرأ وقت التحقق حتى تتبع اللغة الحالية
const base = () => ({
  name: z.string().trim().min(3, { message: i18n.t("family.errors.name") }),
  gender: z.enum(["male", "female"], { message: i18n.t("family.errors.gender") }),
  birthDate: z.string({ message: i18n.t("family.errors.birth") }),
});

export const memberSchema = () =>
  z.object({ ...base(), relation: z.enum(RELATIONS, { message: i18n.t("family.errors.relation") }) });

export const registerSchema = () => z.object(base());

// يرجع { data } أو { errors } بأول رسالة لكل حقل
export function validate(schema, input) {
  const result = schema.safeParse(input);
  if (result.success) return { data: result.data, errors: {} };
  const errors = {};
  for (const issue of result.error.issues) errors[issue.path[0]] ??= issue.message;
  return { data: null, errors };
}
