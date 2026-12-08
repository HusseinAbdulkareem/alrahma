import i18n from "@/i18n";
import { z } from "zod";
import { msg, toErrors } from "@/lib/validation";
import { today } from "@/lib/utils";

export const genders = [
  { value: "male", get label() { return i18n.t("reception:patients.gender.male"); } },
  { value: "female", get label() { return i18n.t("reception:patients.gender.female"); } },
];

export const patientSchema = z.object({
  name: z.string().trim().min(3, msg("reception:patients.validation.name")),
  phone: z
    .string()
    .trim()
    .regex(/^07\d{9}$/, msg("reception:patients.validation.phone")),
  gender: z.enum(
    genders.map((g) => g.value),
    { error: () => i18n.t("reception:patients.validation.gender") },
  ),
  birthDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, msg("reception:patients.validation.birth"))
    .refine((d) => d <= today(), msg("reception:patients.validation.birthFuture")),
});

// تكرار الاسم وتاريخ الميلاد يتحقق منه الخادم
export function validatePatient(form) {
  const result = patientSchema.safeParse(form);
  if (result.success) return { data: result.data, errors: {} };

  return { data: null, errors: toErrors(result.error.issues) };
}
