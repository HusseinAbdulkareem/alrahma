import { z } from "zod";

export const TODAY = "2026-12-02"; // تجريبي لحد ما يجي تاريخ اليوم الحقيقي

export const visitTypes = [
  { value: "new", label: "كشف جديد" },
  { value: "followUp", label: "مراجعة" },
];

export const payModes = [
  { value: "later", label: "يدفع عند الوصول بالمجمع" },
  { value: "deposit", label: "مقدّم للحجز" },
  { value: "full", label: "الكشفية كاملة نقدًا" },
];

export const bookingSchema = z.object({
  patientId: z.string().min(1, "اختر المريض"),
  doctorId: z.string().min(1, "اختر الطبيب"),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "اختر التاريخ")
    .refine((d) => d >= TODAY, "ما يصير الحجز بتاريخ سابق"),
  visitType: z.enum(
    visitTypes.map((v) => v.value),
    { error: "اختر نوع الزيارة" },
  ),
  time: z.string().regex(/^\d{2}:\d{2}$/, "اختر موعدًا من المواعيد الفاضية"),
  payMode: z.enum(payModes.map((p) => p.value)),
});

export function validateBooking(form) {
  const result = bookingSchema.safeParse(form);
  if (result.success) return { data: result.data, errors: {} };

  const errors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (!errors[field]) errors[field] = issue.message;
  }
  return { data: null, errors };
}
