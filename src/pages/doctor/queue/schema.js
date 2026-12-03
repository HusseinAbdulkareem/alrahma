import { z } from "zod";
import { msg } from "@/lib/validation";

const itemSchema = z.object({
  name: z.string().trim().min(2, msg("doctor:validation.drugName")),
  dose: z.string().trim(),
  qty: z
    .string()
    .min(1, msg("doctor:validation.qty"))
    .pipe(
      z.coerce
        .number()
        .int(msg("doctor:validation.qtyInteger"))
        .min(1, msg("doctor:validation.qtyPositive")),
    ),
});

const consultationSchema = z.object({
  complaint: z.string().trim(),
  diagnosis: z.string().trim().min(3, msg("doctor:validation.diagnosis")),
  notes: z.string().trim(),
  items: z.array(itemSchema),
  testKeys: z.array(z.string()),
});

// صف الدواء الفاضي بالكامل يتجاهل (ما يعتبر خطأ)
export function validateConsultation(form) {
  const items = form.items.filter((i) => i.name.trim() || i.dose.trim() || i.qty);
  const result = consultationSchema.safeParse({ ...form, items });
  if (result.success) return { data: result.data, errors: {} };

  const errors = {};
  for (const issue of result.error.issues) {
    // الأخطاء داخل صف دواء: items.<index>.<field>
    const key = issue.path.join(".");
    if (!errors[key]) errors[key] = issue.message;
  }
  return { data: null, errors };
}

export const emptyItem = () => ({ key: crypto.randomUUID(), name: "", dose: "", qty: "" });
export const emptyConsultation = () => ({
  complaint: "",
  diagnosis: "",
  notes: "",
  items: [emptyItem()],
  testKeys: [],
});

