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

const dayValues = days.map((d) => d.value);

const time = (labelKey) =>
  z.string().regex(
    /^([01]\d|2[0-3]):[0-5]\d$/,
    msg("admin:schedules.validation.timeRequired", () => ({
      label: i18n.t(`admin:schedules.fields.${labelKey}`),
    })),
  );

const orderRule = [
  (d) => d.to > d.from,
  { path: ["to"], error: () => i18n.t("admin:schedules.validation.order") },
];

// تعديل دوام قائم: يوم واحد
export const scheduleSchema = z
  .object({
    day: z.enum(dayValues, { error: () => i18n.t("admin:schedules.validation.day") }),
    from: time("from"),
    to: time("to"),
  })
  .refine(...orderRule);

// إضافة دوام: يوم أو أكثر بالوقت نفسه
export const newSchedulesSchema = z
  .object({
    days: z.array(z.enum(dayValues)).min(1, { error: () => i18n.t("admin:schedules.validation.daysRequired") }),
    from: time("from"),
    to: time("to"),
  })
  .refine(...orderRule);

// others: دوام الطبيب نفسه دون السجل الجاري تعديله
export function validateSchedule(form, others) {
  const multi = Array.isArray(form.days);
  const result = (multi ? newSchedulesSchema : scheduleSchema).safeParse(form);
  if (!result.success) return { data: null, errors: toErrors(result.error.issues) };

  const data = result.data;
  const picked = multi ? data.days : [data.day];
  const clashing = days.filter((d) =>
    picked.includes(d.value) &&
    others.some((s) => s.day === d.value && data.from < s.to && s.from < data.to),
  );
  if (clashing.length) {
    return {
      data: null,
      errors: {
        from: i18n.t("admin:schedules.validation.overlap", {
          days: clashing.map((d) => d.label).join("، "),
        }),
      },
    };
  }
  return { data, errors: {} };
}
