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

const minutes = (label) =>
  z
    .string()
    .trim()
    .min(1, `${label} مطلوبة`)
    .transform(Number)
    .pipe(
      z
        .number({ error: `${label} يجب أن تكون رقمًا` })
        .int(`${label} يجب أن تكون رقمًا صحيحًا`)
        .min(5, `${label} لا تقل عن 5 دقائق`)
        .max(120, `${label} لا تزيد عن 120 دقيقة`),
    );

export const doctorSchema = z
  .object({
    name: z.string().trim().min(3, "اسم الطبيب مطلوب (3 أحرف على الأقل)"),
    specialty: z.string().trim().min(2, "الاختصاص مطلوب"),
    phone: z
      .string()
      .trim()
      .regex(/^07\d{9}$/, "رقم الموبايل غير صحيح، مثال: 07701234567"),
    newVisitMinutes: minutes("مدة الكشف الجديد"),
    followUpMinutes: minutes("مدة المراجعة"),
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
