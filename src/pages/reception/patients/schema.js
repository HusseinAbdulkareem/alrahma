import { z } from "zod";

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

// ملف واحد لكل شخص: نفس الاسم + نفس تاريخ الميلاد = مسجل مسبقًا
// (الموبايل ممكن يتكرر لأن أفراد العائلة يشتركون بنفس الرقم)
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

  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (!errors[field]) errors[field] = issue.message;
  }
  return { data: null, errors };
}
