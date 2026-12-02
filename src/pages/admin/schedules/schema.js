import { z } from "zod";

// الأسبوع العراقي يبدأ من السبت
export const days = [
  { value: "sat", label: "السبت" },
  { value: "sun", label: "الأحد" },
  { value: "mon", label: "الاثنين" },
  { value: "tue", label: "الثلاثاء" },
  { value: "wed", label: "الأربعاء" },
  { value: "thu", label: "الخميس" },
  { value: "fri", label: "الجمعة" },
];

const time = (label) =>
  z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, `${label} مطلوب`);

export const scheduleSchema = z
  .object({
    day: z.enum(
      days.map((d) => d.value),
      { error: "اختر اليوم" },
    ),
    from: time("وقت البداية"),
    to: time("وقت النهاية"),
  })
  .refine((d) => d.to > d.from, {
    path: ["to"],
    message: "وقت النهاية لازم يكون بعد البداية",
  });

const toErrors = (issues) => {
  const errors = {};
  for (const issue of issues) {
    const field = issue.path[0];
    if (!errors[field]) errors[field] = issue.message;
  }
  return errors;
};

// others: دوام نفس الطبيب بدون السجل اللي يتعدل
export function validateSchedule(form, others) {
  const result = scheduleSchema.safeParse(form);
  if (!result.success) return { data: null, errors: toErrors(result.error.issues) };

  const data = result.data;
  const overlaps = others.some(
    (s) => s.day === data.day && data.from < s.to && s.from < data.to,
  );
  if (overlaps) {
    return {
      data: null,
      errors: { from: "يتعارض مع دوام ثاني بنفس اليوم" },
    };
  }
  return { data, errors: {} };
}
