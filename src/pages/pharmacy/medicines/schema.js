import i18n from "@/i18n";
import { z } from "zod";
import { msg, toErrors } from "@/lib/validation";

// حالة الدواء يحسبها الخادم: صلاحيته ومخزونه
export const medicineStatuses = {
  ok: { get label() { return i18n.t("pharmacy:medicines.status.ok"); }, className: "bg-success/15 text-success" },
  low: { get label() { return i18n.t("pharmacy:medicines.status.low"); }, className: "bg-warning/15 text-warning" },
  out: { get label() { return i18n.t("pharmacy:medicines.status.out"); }, className: "bg-destructive/10 text-destructive" },
  expiring: { get label() { return i18n.t("pharmacy:medicines.status.expiring"); }, className: "bg-warning/15 text-warning" },
  expired: { get label() { return i18n.t("pharmacy:medicines.status.expired"); }, className: "bg-destructive/10 text-destructive" },
  inactive: { get label() { return i18n.t("pharmacy:medicines.status.inactive"); }, className: "bg-muted text-muted-foreground" },
};

const whole = (key) =>
  z
    .string()
    .trim()
    .min(1, msg(`pharmacy:medicines.validation.${key}`))
    .pipe(
      z.coerce
        .number()
        .int(msg("pharmacy:medicines.validation.integer"))
        .min(0, msg("pharmacy:medicines.validation.negative")),
    );

const medicineSchema = z.object({
  name: z.string().trim().min(2, msg("pharmacy:medicines.validation.name")),
  unitPrice: whole("price"),
  stock: whole("stock"),
  expiresAt: z.string().min(1, msg("pharmacy:medicines.validation.expiresAt")),
  isActive: z.boolean(),
});

export function validateMedicine(form) {
  const result = medicineSchema.safeParse(form);
  if (result.success) return { data: result.data, errors: {} };
  return { data: null, errors: toErrors(result.error.issues) };
}
