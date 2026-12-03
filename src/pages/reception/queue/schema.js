import i18n from "@/i18n";
import { z } from "zod";
import { msg, toErrors } from "@/lib/validation";

export const statuses = {
  booked: { get label() { return i18n.t("reception:queue.status.booked"); }, className: "bg-muted text-muted-foreground" },
  waiting: { get label() { return i18n.t("reception:queue.status.waiting"); }, className: "bg-warning/15 text-warning" },
  inConsult: { get label() { return i18n.t("reception:queue.status.inConsult"); }, className: "bg-primary/10 text-primary" },
  done: { get label() { return i18n.t("reception:queue.status.done"); }, className: "bg-success/15 text-success" },
  noShow: { get label() { return i18n.t("reception:queue.status.noShow"); }, className: "bg-destructive/10 text-destructive" },
};

// مراجع بدون موعد
export const walkInSchema = z.object({
  patientId: z.string().min(1, msg("reception:validation.patient")),
  doctorId: z.string().min(1, msg("reception:validation.doctor")),
});

export function validateWalkIn(form) {
  const result = walkInSchema.safeParse(form);
  if (result.success) return { data: result.data, errors: {} };

  return { data: null, errors: toErrors(result.error.issues) };
}
