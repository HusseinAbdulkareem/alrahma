import { z } from "zod";
import { toErrors } from "@/lib/validation";

export const genders = [
  { value: "male", label: "ذكر" },
  { value: "female", label: "أنثى" },
];

export const patientSchema = z.object({
  name: z.string().trim().min(3, "اسم المريض مطلوب (3 أحرف على الأقل)"),
  phone: z
    .string()
    .trim()
    .regex(/^07\d{9}$/, "رقم الموبايل غير صحيح، مثال: 07701234567"),
  gender: z.enum(
    genders.map((g) => g.value),
    { error: "اختر الجنس" },
  ),
  birthDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "تاريخ الميلاد مطلوب")
    .refine((d) => d <= "2026-12-02", "تاريخ الميلاد لا يكون بالمستقبل"),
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
      errors.name = "هذا المريض مسجل مسبقًا بنفس الاسم وتاريخ الميلاد";
      return { data: null, errors };
    }
    return { data: result.data, errors };
  }

  return { data: null, errors: toErrors(result.error.issues) };
}
