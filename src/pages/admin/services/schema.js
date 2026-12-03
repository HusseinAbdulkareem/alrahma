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
        .positive(msg("admin:services.validation.pricePositive")),
    ),
  currency: z.enum(
    currencies.map((c) => c.value),
    { error: () => i18n.t("admin:services.validation.currency") },
  ),
  isActive: z.boolean(),
});

export function validateService(form) {
  const result = serviceSchema.safeParse(form);
  if (result.success) return { data: result.data, errors: {} };

  return { data: null, errors: toErrors(result.error.issues) };
}
