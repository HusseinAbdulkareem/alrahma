import { z } from "zod";
import { toErrors } from "@/lib/validation";

export const TODAY = "2026-12-02";
export const visitTypes = [
  { value: "new", label: "كشف جديد" },
  { value: "followUp", label: "مراجعة" },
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
});

export function validateBooking(form) {
  const result = bookingSchema.safeParse(form);
  if (result.success) return { data: result.data, errors: {} };

  return { data: null, errors: toErrors(result.error.issues) };
}
