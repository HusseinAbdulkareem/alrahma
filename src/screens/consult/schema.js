import { z } from "zod";
import i18n from "@/i18n";

// رسائل الأخطاء تُقرأ وقت التحقق حتى تتبع اللغة الحالية
const itemSchema = () =>
  z.object({
    name: z.string().trim().min(2, { message: i18n.t("doctor.consult.errors.drugName") }),
    dose: z.string().trim(),
    qty: z.string().regex(/^[1-9]\d*$/, { message: i18n.t("doctor.consult.errors.qty") }),
  });

const consultSchema = () =>
  z.object({
    complaint: z.string().trim(),
    diagnosis: z.string().trim().min(3, { message: i18n.t("doctor.consult.errors.diagnosis") }),
    notes: z.string().trim(),
    items: z.array(itemSchema()),
    testIds: z.array(z.number()),
  });

let counter = 0;
export const emptyItem = () => ({ key: `item-${++counter}`, name: "", dose: "", qty: "" });
export const emptyConsult = () => ({ complaint: "", diagnosis: "", notes: "", items: [emptyItem()], testIds: [] });

// صف الدواء الفاضي بالكامل يتجاهل (ما يعتبر خطأ). الأخطاء بمفتاح: diagnosis أو items.<i>.<field>
export function validateConsult(form) {
  const items = form.items.filter((i) => i.name.trim() || i.dose.trim() || i.qty);
  const result = consultSchema().safeParse({ ...form, items });
  if (result.success) return { data: result.data, errors: {} };
  const errors = {};
  for (const issue of result.error.issues) errors[issue.path.join(".")] ??= issue.message;
  return { data: null, errors };
}
