import { z } from "zod";
import i18n from "@/i18n";
import { msg, toErrors } from "@/lib/validation";

const whole = (labelKey, min, max) => {
  const params = () => ({ label: i18n.t(`admin:settings.fields.${labelKey}`), min, max });
  return z
    .string()
    .trim()
    .min(1, msg("admin:validation.required", params))
    .transform(Number)
    .pipe(
      z
        .number({ error: () => i18n.t("admin:validation.number", params()) })
        .int(msg("admin:settings.validation.integer", params))
        .min(min, msg("admin:validation.min", params))
        .max(max, msg("admin:settings.validation.max", params)),
    );
};

export const policiesSchema = z.object({
  bookingAheadDays: whole("bookingAheadDays", 1, 90),
  cancelWindowHours: whole("cancelWindowHours", 0, 72),
  noShowLimit: whole("noShowLimit", 1, 10),
  noShowBlockDays: whole("noShowBlockDays", 1, 365),
  depositAmount: whole("depositAmount", 0, 1000000),
  prescriptionValidityDays: whole("prescriptionValidityDays", 1, 365),
  usdRate: whole("usdRate", 1, 100000),
  settlementPeriod: z.enum(["weekly", "biweekly", "monthly"]),
});

// سعر الدولار يبقى فارغًا حتى يحدده المدير أول مرة، وبعدها لا يُمسح
export function validatePolicies(form, rateSet) {
  const skipRate = !rateSet && form.usdRate.trim() === "";
  const schema = skipRate ? policiesSchema.omit({ usdRate: true }) : policiesSchema;
  const result = schema.safeParse(form);
  if (result.success) return { data: result.data, errors: {} };

  return { data: null, errors: toErrors(result.error.issues) };
}
