import i18n from "@/i18n";
import { z } from "zod";
import { msg, toErrors } from "@/lib/validation";

export const statuses = {
  ready: { get label() { return i18n.t("pharmacy:prescriptions.status.ready"); }, className: "bg-warning/15 text-warning" },
  dispensed: { get label() { return i18n.t("pharmacy:prescriptions.status.dispensed"); }, className: "bg-success/15 text-success" },
  expired: { get label() { return i18n.t("pharmacy:prescriptions.status.expired"); }, className: "bg-destructive/10 text-destructive" },
  cancelled: { get label() { return i18n.t("pharmacy:prescriptions.status.cancelled"); }, className: "bg-muted text-muted-foreground" },
};

// ── صرف وصفة ─────────────────────────────────────
// تُصرف الوصفة مرة واحدة، فتُسجَّل الكمية المصروفة فعلاً لكل دواء (قد تكون أقل إن لم يتوفر)
// items: أدوية الوصفة { id, name, qty }
export function validateDispense(form, items) {
  const shape = Object.fromEntries(
    items.map((item) => [
      String(item.id),
      z
        .string()
        .min(1, msg("pharmacy:prescriptions.validation.qty"))
        .pipe(
          z.coerce
            .number()
            .int(msg("pharmacy:prescriptions.validation.integer"))
            .min(0, msg("pharmacy:prescriptions.validation.negative"))
            .max(item.qty, msg("pharmacy:prescriptions.validation.max", { qty: item.qty })),
        ),
    ]),
  );
  const schema = z.object(shape).refine(
    (values) => Object.values(values).some((qty) => qty > 0),
    { path: ["general"], error: () => i18n.t("pharmacy:prescriptions.validation.atLeastOne") },
  );

  const result = schema.safeParse(form);
  if (result.success) return { data: result.data, errors: {} };

  return { data: null, errors: toErrors(result.error.issues) };
}
