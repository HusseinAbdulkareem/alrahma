import i18n from "@/i18n";
import { z } from "zod";
import { msg, toErrors } from "@/lib/validation";

export const roles = [
  { value: "reception", get label() { return i18n.t("admin:staff.roles.reception"); }, get hint() { return i18n.t("admin:staff.roles.receptionHint"); } },
  { value: "doctor", get label() { return i18n.t("admin:staff.roles.doctor"); }, get hint() { return i18n.t("admin:staff.roles.doctorHint"); } },
  { value: "lab", get label() { return i18n.t("admin:staff.roles.lab"); }, get hint() { return i18n.t("admin:staff.roles.labHint"); } },
  { value: "pharmacy", get label() { return i18n.t("admin:staff.roles.pharmacy"); }, get hint() { return i18n.t("admin:staff.roles.pharmacyHint"); } },
  { value: "accountant", get label() { return i18n.t("admin:staff.roles.accountant"); }, get hint() { return i18n.t("admin:staff.roles.accountantHint"); } },
];

const base = {
  name: z.string().trim().min(3, msg("admin:staff.validation.name")),
  phone: z
    .string()
    .trim()
    .regex(/^07\d{9}$/, msg("admin:validation.phone")),
  role: z.enum(
    roles.map((r) => r.value),
    { error: () => i18n.t("admin:staff.validation.role") },
  ),
  isActive: z.boolean(),
};

const passwordRule = z.string().min(8, msg("admin:staff.validation.password"));

// عند الإضافة: كلمة المرور مطلوبة | عند التعديل: اتركها فارغة إن لم ترد تغييرها
const createSchema = z.object({ ...base, password: passwordRule });
const editSchema = z.object({
  ...base,
  password: z.union([z.literal(""), passwordRule]),
});

export function validateStaff(form, isEdit) {
  const result = (isEdit ? editSchema : createSchema).safeParse(form);
  if (result.success) return { data: result.data, errors: {} };

  return { data: null, errors: toErrors(result.error.issues) };
}
