import { z } from "zod";

const share = (label) =>
  z
    .string()
    .trim()
    .min(1, `${label} مطلوبة`)
    .transform(Number)
    .pipe(
      z
        .number({ error: `${label} يجب أن تكون رقمًا` })
        .min(0, `${label} لا تقل عن 0`)
        .max(100, `${label} لا تزيد عن 100`),
    );

export const doctorSchema = z.object({
  name: z.string().trim().min(3, "اسم الطبيب مطلوب (3 أحرف على الأقل)"),
  specialty: z.string().trim().min(2, "الاختصاص مطلوب"),
  phone: z
    .string()
    .trim()
    .regex(/^07\d{9}$/, "رقم الموبايل غير صحيح، مثال: 07701234567"),
  branchIds: z.array(z.number()).min(1, "اختر فرعًا واحدًا على الأقل"),
  consultationShare: share("نسبة الكشفية"),
  servicesShare: share("نسبة الخدمات"),
  isActive: z.boolean(),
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
