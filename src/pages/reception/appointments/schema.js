import i18n from "@/i18n";
import { z } from "zod";
import { msg, toErrors } from "@/lib/validation";
import { today } from "@/lib/utils";
import { visitTypes } from "@/pages/reception/booking/schema";

export { visitTypes };

export const statuses = {
  booked: { get label() { return i18n.t("reception:appointments.status.booked"); }, className: "bg-muted text-muted-foreground" },
  waiting: { get label() { return i18n.t("reception:appointments.status.waiting"); }, className: "bg-warning/15 text-warning" },
  inConsult: { get label() { return i18n.t("reception:appointments.status.inConsult"); }, className: "bg-primary/10 text-primary" },
  done: { get label() { return i18n.t("reception:appointments.status.done"); }, className: "bg-success/15 text-success" },
  noShow: { get label() { return i18n.t("reception:appointments.status.noShow"); }, className: "bg-destructive/10 text-destructive" },
  needsRebook: {
    get label() { return i18n.t("reception:appointments.status.needsRebook"); },
    className: "bg-warning/15 text-warning",
  },
  cancelled: { get label() { return i18n.t("reception:appointments.status.cancelled"); }, className: "bg-destructive/10 text-destructive" },
};

// ── تغيير موعد ───────────────────────────────────
export const rescheduleSchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, msg("reception:booking.validation.date"))
    .refine((d) => d >= today(), msg("reception:booking.validation.past")),
  time: z.string().regex(/^\d{2}:\d{2}$/, msg("reception:booking.validation.time")),
});

// ── إشعار المرضى بغياب أو تأخر الطبيب ─────────────
export const absenceKinds = [
  { value: "delay", get label() { return i18n.t("reception:appointments.absence.delay"); } },
  { value: "absent", get label() { return i18n.t("reception:appointments.absence.absent"); } },
];

export const absenceSchema = z
  .object({
    doctorId: z.string().min(1, msg("reception:validation.doctor")),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, msg("reception:booking.validation.date")),
    kind: z.enum(absenceKinds.map((k) => k.value)),
    minutes: z.string(),
  })
  .refine((v) => v.kind !== "delay" || Number(v.minutes) > 0, {
    path: ["minutes"],
    error: () => i18n.t("reception:appointments.validation.delayMinutes"),
  });

export function validateReschedule(form) {
  const result = rescheduleSchema.safeParse(form);
  if (result.success) return { data: result.data, errors: {} };
  return { data: null, errors: toErrors(result.error.issues) };
}

// affectedCount: عدد المواعيد المحجوزة التي ستتأثر
export function validateAbsence(form, affectedCount) {
  const result = absenceSchema.safeParse(form);
  if (!result.success) {
    return { data: null, errors: toErrors(result.error.issues) };
  }
  if (affectedCount === 0) {
    return {
      data: null,
      errors: { date: i18n.t("reception:appointments.validation.noBookings") },
    };
  }
  return { data: result.data, errors: {} };
}
