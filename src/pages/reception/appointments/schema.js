import { z } from "zod";
import { TODAY, visitTypes } from "@/pages/reception/booking/schema";

export { visitTypes };

export const statuses = {
  booked: { label: "محجوز", className: "bg-muted text-muted-foreground" },
  needsRebook: {
    label: "بحاجة إعادة حجز",
    className: "bg-warning/15 text-warning",
  },
  cancelled: { label: "ملغي", className: "bg-destructive/10 text-destructive" },
};

// ── تغيير موعد ───────────────────────────────────
export const rescheduleSchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "اختر التاريخ")
    .refine((d) => d >= TODAY, "ما يصير الحجز بتاريخ سابق"),
  time: z.string().regex(/^\d{2}:\d{2}$/, "اختر موعدًا من المواعيد الفاضية"),
});

// ── إشعار المرضى بغياب أو تأخر الطبيب ─────────────
export const absenceKinds = [
  { value: "delay", label: "الطبيب متأخر" },
  { value: "absent", label: "الطبيب غائب (ما يداوم)" },
];

export const absenceSchema = z
  .object({
    doctorId: z.string().min(1, "اختر الطبيب"),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "اختر التاريخ"),
    kind: z.enum(absenceKinds.map((k) => k.value)),
    minutes: z.string(),
  })
  .refine((v) => v.kind !== "delay" || Number(v.minutes) > 0, {
    path: ["minutes"],
    message: "اكتب مدة التأخير بالدقائق",
  });

const toErrors = (issues) => {
  const errors = {};
  for (const issue of issues) {
    const field = issue.path[0];
    if (!errors[field]) errors[field] = issue.message;
  }
  return errors;
};

export function validateReschedule(form) {
  const result = rescheduleSchema.safeParse(form);
  if (result.success) return { data: result.data, errors: {} };
  return { data: null, errors: toErrors(result.error.issues) };
}

// affectedCount: عدد المواعيد المحجوزة اللي راح تتأثر
export function validateAbsence(form, affectedCount) {
  const result = absenceSchema.safeParse(form);
  if (!result.success) {
    return { data: null, errors: toErrors(result.error.issues) };
  }
  if (affectedCount === 0) {
    return {
      data: null,
      errors: { date: "ما أكو مواعيد محجوزة لهذا الطبيب بهذا اليوم" },
    };
  }
  return { data: result.data, errors: {} };
}
