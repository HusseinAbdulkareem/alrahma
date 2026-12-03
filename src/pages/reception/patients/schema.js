import i18n from "@/i18n";
import { z } from "zod";
import { msg, toErrors } from "@/lib/validation";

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
    .refine((d) => d <= "2026-12-02", msg("reception:patients.validation.birthFuture")),
});

export function validatePatient(form, others) {
  const result = patientSchema.safeParse(form);
  const errors = {};

  if (result.success) {
    const duplicate = others.find(
      (p) =>
        p.name.trim() === result.data.name &&
        p.birthDate === result.data.birthDate,
    );
    if (duplicate) {
      errors.name = i18n.t("reception:patients.validation.duplicate");
      return { data: null, errors };
    }
    return { data: result.data, errors };
  }

  return { data: null, errors: toErrors(result.error.issues) };
}
