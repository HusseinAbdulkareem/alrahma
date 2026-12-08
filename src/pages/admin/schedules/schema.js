import i18n from "@/i18n";
import { z } from "zod";
import { msg, toErrors } from "@/lib/validation";

// الأسبوع العراقي يبدأ من السبت
export const days = [
  { value: "sat", get label() { return i18n.t("admin:days.sat"); } },
  { value: "sun", get label() { return i18n.t("admin:days.sun"); } },
  { value: "mon", get label() { return i18n.t("admin:days.mon"); } },
  { value: "tue", get label() { return i18n.t("admin:days.tue"); } },
  { value: "wed", get label() { return i18n.t("admin:days.wed"); } },
  { value: "thu", get label() { return i18n.t("admin:days.thu"); } },
  { value: "fri", get label() { return i18n.t("admin:days.fri"); } },
];

const time = (labelKey) =>
  z.string().regex(
    /^([01]\d|2[0-3]):[0-5]\d$/,
    msg("admin:schedules.validation.timeRequired", () => ({
      label: i18n.t(`admin:schedules.fields.${labelKey}`),
    })),
  );

export const scheduleSchema = z
  .object({
    day: z.enum(
      days.map((d) => d.value),
      { error: () => i18n.t("admin:schedules.validation.day") },
    ),
    from: time("from"),
    to: time("to"),
  })
  .refine((d) => d.to > d.from, {
    path: ["to"],
    error: () => i18n.t("admin:schedules.validation.order"),
  });

// others: دوام الطبيب نفسه دون السجل الجاري تعديله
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
      errors: { from: i18n.t("admin:schedules.validation.overlap") },
    };
  }
  return { data, errors: {} };
}
