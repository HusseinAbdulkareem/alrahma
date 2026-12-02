import { z } from "zod";

export const categories = [
  { value: "analysis", label: "تحليل" },
  { value: "xray", label: "أشعة" },
  { value: "procedure", label: "إجراء" },
];

export const currencies = [
  { value: "IQD", label: "دينار عراقي" },
  { value: "USD", label: "دولار" },
];

export const serviceSchema = z.object({
  name: z.string().trim().min(2, "اسم الخدمة مطلوب"),
  category: z.enum(
    categories.map((c) => c.value),
    { error: "اختر التصنيف" },
  ),
  price: z
    .string()
    .trim()
    .min(1, "السعر مطلوب")
    .transform(Number)
    .pipe(
      z
        .number({ error: "السعر يجب أن يكون رقمًا" })
        .positive("السعر يجب أن يكون أكبر من صفر"),
    ),
  currency: z.enum(
    currencies.map((c) => c.value),
    { error: "اختر العملة" },
  ),
  isActive: z.boolean(),
});

export function validateService(form) {
  const result = serviceSchema.safeParse(form);
  if (result.success) return { data: result.data, errors: {} };

  const errors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (!errors[field]) errors[field] = issue.message;
  }
  return { data: null, errors };
}
