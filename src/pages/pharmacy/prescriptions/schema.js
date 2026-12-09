import i18n from "@/i18n";
import { z } from "zod";
import { msg, toErrors } from "@/lib/validation";

export const statuses = {
  ready: { get label() { return i18n.t("pharmacy:prescriptions.status.ready"); }, className: "bg-warning/15 text-warning" },
  partial: { get label() { return i18n.t("pharmacy:prescriptions.status.partial"); }, className: "bg-warning/15 text-warning" },
  dispensed: { get label() { return i18n.t("pharmacy:prescriptions.status.dispensed"); }, className: "bg-success/15 text-success" },
  expired: { get label() { return i18n.t("pharmacy:prescriptions.status.expired"); }, className: "bg-destructive/10 text-destructive" },
  cancelled: { get label() { return i18n.t("pharmacy:prescriptions.status.cancelled"); }, className: "bg-muted text-muted-foreground" },
};

// ── صرف وصفة ─────────────────────────────────────
// الصرف قد يكون جزئياً: تُسجَّل الكمية المصروفة الآن لكل دواء بقي منه شيء (قد تكون أقل إن لم يتوفر)
// ولكل دواء مصروف سعر الوحدة، ومنه تُحسب مبيعات الصيدلية. مفتاح السعر في النموذج: p<id>
// items: الأدوية التي بقي منها شيء { id, name, remaining }
export function validateDispense(form, items) {
  const shape = {};
  for (const item of items) {
    shape[String(item.id)] = z
      .string()
      .min(1, msg("pharmacy:prescriptions.validation.qty"))
      .pipe(
        z.coerce
          .number()
          .int(msg("pharmacy:prescriptions.validation.integer"))
          .min(0, msg("pharmacy:prescriptions.validation.negative"))
          .max(item.remaining, msg("pharmacy:prescriptions.validation.max", { qty: item.remaining }))
          .refine((qty) => item.stock == null || qty <= item.stock, {
            error: () => i18n.t("pharmacy:prescriptions.validation.stock", { qty: item.stock }),
          }),
      );
    shape[`p${item.id}`] = z.string().trim();
  }

  const schema = z.object(shape).superRefine((values, ctx) => {
    if (!items.some((item) => values[String(item.id)] > 0)) {
      ctx.addIssue({ code: "custom", path: ["general"], message: i18n.t("pharmacy:prescriptions.validation.atLeastOne") });
    }
    for (const item of items) {
      const price = values[`p${item.id}`];
      if (values[String(item.id)] > 0 && !/^\d+$/.test(price)) {
        ctx.addIssue({ code: "custom", path: [`p${item.id}`], message: i18n.t("pharmacy:prescriptions.validation.price") });
      }
    }
  });

  const result = schema.safeParse(form);
  if (!result.success) return { data: null, errors: toErrors(result.error.issues) };

  const quantities = {};
  const prices = {};
  for (const item of items) {
    quantities[item.id] = result.data[String(item.id)];
    if (quantities[item.id] > 0) prices[item.id] = Number(result.data[`p${item.id}`]);
  }
  return { data: { quantities, prices }, errors: {} };
}
