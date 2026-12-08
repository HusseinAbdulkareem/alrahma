import i18n from "@/i18n";
import { z } from "zod";
import { msg, toErrors } from "@/lib/validation";

export const categories = [
  { value: "analysis", get label() { return i18n.t("admin:services.categories.analysis"); } },
  { value: "xray", get label() { return i18n.t("admin:services.categories.xray"); } },
  { value: "procedure", get label() { return i18n.t("admin:services.categories.procedure"); } },
];

export const currencies = [
  { value: "IQD", get label() { return i18n.t("admin:services.currencies.IQD"); } },
  { value: "USD", get label() { return i18n.t("admin:services.currencies.USD"); } },
];

// شكل نتيجة التحليل أو الأشعة: رقم يُقارن بالمعدل الطبيعي، أو ملف
export const resultKinds = [
  { value: "number", get label() { return i18n.t("admin:services.resultKinds.number"); } },
  { value: "file", get label() { return i18n.t("admin:services.resultKinds.file"); } },
];

// حدّ المعدل الطبيعي اختياري
const limit = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : Number(v)))
  .pipe(
    z
      .number({ error: () => i18n.t("admin:services.validation.limit") })
      .min(0, msg("admin:services.validation.limit"))
      .nullable(),
  );

export const serviceSchema = z.object({
  name: z.string().trim().min(2, msg("admin:services.validation.name")),
  category: z.enum(
    categories.map((c) => c.value),
    { error: () => i18n.t("admin:services.validation.category") },
  ),
  price: z
    .string()
    .trim()
    .min(1, msg("admin:services.validation.priceRequired"))
    .transform(Number)
    .pipe(
      z
        .number({ error: () => i18n.t("admin:services.validation.priceNumber") })
        .int(msg("admin:services.validation.priceInteger"))
        .positive(msg("admin:services.validation.pricePositive")),
    ),
  currency: z.enum(
    currencies.map((c) => c.value),
    { error: () => i18n.t("admin:services.validation.currency") },
  ),
  isActive: z.boolean(),
  resultKind: z.enum(resultKinds.map((k) => k.value)),
  resultUnit: z.string().trim().max(20, msg("admin:services.validation.unit")),
  resultMin: limit,
  resultMax: limit,
})
  .refine((s) => s.resultMin === null || s.resultMax === null || s.resultMax >= s.resultMin, {
    path: ["resultMax"],
    error: () => i18n.t("admin:services.validation.range"),
  });

export function validateService(form) {
  const result = serviceSchema.safeParse(form);
  if (result.success) {
    const data = result.data;
    // الإجراء ليست له نتيجة
    const resultKind = data.category === "procedure" ? null : data.resultKind;
    const number = resultKind === "number";
    return {
      data: {
        ...data,
        resultKind,
        resultUnit: number ? data.resultUnit || null : null,
        resultMin: number ? data.resultMin : null,
        resultMax: number ? data.resultMax : null,
      },
      errors: {},
    };
  }

  return { data: null, errors: toErrors(result.error.issues) };
}
