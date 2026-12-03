import { z } from "zod";

const whole = (label, min, max) =>
  z
    .string()
    .trim()
    .min(1, `${label} مطلوب`)
    .transform(Number)
    .pipe(
      z
        .number({ error: `${label} يجب أن يكون رقمًا` })
        .int(`${label} يجب أن يكون رقمًا صحيحًا`)
        .min(min, `${label} لا يقل عن ${min}`)
        .max(max, `${label} لا يزيد عن ${max}`),
    );

export const policiesSchema = z.object({
  bookingAheadDays: whole("مدة الحجز المسبق", 1, 90),
  cancelWindowHours: whole("مهلة الإلغاء", 0, 72),
  noShowLimit: whole("عدد الغيابات", 1, 10),
  noShowBlockDays: whole("مدة التقييد", 1, 365),
  depositAmount: whole("مبلغ المقدم", 0, 1000000),
  prescriptionValidityDays: whole("صلاحية الوصفة", 1, 365),
});

export function validatePolicies(form) {
  const result = policiesSchema.safeParse(form);
  if (result.success) return { data: result.data, errors: {} };

  const errors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (!errors[field]) errors[field] = issue.message;
  }
  return { data: null, errors };
}
