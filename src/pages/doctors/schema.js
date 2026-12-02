import { z } from "zod";

const amount = (label, min) =>
  z
    .string()
    .trim()
    .min(1, `${label} مطلوب`)
    .transform(Number)
    .pipe(
      z
        .number({ error: `${label} يجب أن يكون رقمًا` })
        .min(min, `${label} لا يقل عن ${min}`),
    );

export const doctorSchema = z
  .object({
    name: z.string().trim().min(3, "اسم الطبيب مطلوب (3 أحرف على الأقل)"),
    specialty: z.string().trim().min(2, "الاختصاص مطلوب"),
    phone: z
      .string()
      .trim()
      .regex(/^07\d{9}$/, "رقم الموبايل غير صحيح، مثال: 07701234567"),
    branchIds: z.array(z.number()).min(1, "اختر فرعًا واحدًا على الأقل"),
    consultationFee: amount("سعر الكشفية", 1),
    clinicShare: amount("حصة المجمع", 0),
    isActive: z.boolean(),
  })
  .refine((d) => d.clinicShare <= d.consultationFee, {
    path: ["clinicShare"],
    message: "حصة المجمع لا تزيد عن سعر الكشفية",
  });

export function validateDoctor(form) {
  const result = doctorSchema.safeParse(form);
  if (result.success) return { data: result.data, errors: {} };

  const errors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (!errors[field]) errors[field] = issue.message;
  }
  return { data: null, errors };
}
