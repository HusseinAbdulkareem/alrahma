import { z } from "zod";
import i18n from "@/i18n";
import { msg, toErrors } from "@/lib/validation";

// labelKey: مفتاح اسم الحقل في ملف الترجمة، ويُدمج في رسائل الخطأ
const lbl = (labelKey) => () => ({ label: i18n.t(`admin:${labelKey}`) });

const amount = (labelKey, min) =>
  z
    .string()
    .trim()
    .min(1, msg("admin:validation.required", lbl(labelKey)))
    .transform(Number)
    .pipe(
      z
        .number({ error: () => i18n.t("admin:validation.number", lbl(labelKey)()) })
        .min(min, msg("admin:validation.min", () => ({ ...lbl(labelKey)(), min }))),
    );

const minutes = (labelKey) =>
  z
    .string()
    .trim()
    .min(1, msg("admin:validation.requiredF", lbl(labelKey)))
    .transform(Number)
    .pipe(
      z
        .number({ error: () => i18n.t("admin:validation.numberF", lbl(labelKey)()) })
        .int(msg("admin:validation.integerF", lbl(labelKey)))
        .min(5, msg("admin:validation.minMinutes", lbl(labelKey)))
        .max(120, msg("admin:validation.maxMinutes", lbl(labelKey))),
    );

export const doctorSchema = z
  .object({
    name: z.string().trim().min(3, msg("admin:doctors.validation.name")),
    specialty: z.string().trim().min(2, msg("admin:doctors.validation.specialty")),
    phone: z
      .string()
      .trim()
      .regex(/^07\d{9}$/, msg("admin:validation.phone")),
    newVisitMinutes: minutes("doctors.fields.newVisitMinutes"),
    followUpMinutes: minutes("doctors.fields.followUpMinutes"),
    consultationFee: amount("doctors.fields.consultationFee", 1),
    clinicShare: amount("doctors.fields.clinicShare", 0),
    isActive: z.boolean(),
  })
  .refine((d) => d.clinicShare <= d.consultationFee, {
    path: ["clinicShare"],
    error: () => i18n.t("admin:doctors.validation.share"),
  });

export function validateDoctor(form) {
  const result = doctorSchema.safeParse(form);
  if (result.success) return { data: result.data, errors: {} };

  return { data: null, errors: toErrors(result.error.issues) };
}
