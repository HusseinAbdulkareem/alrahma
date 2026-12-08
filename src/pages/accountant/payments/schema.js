import i18n from "@/i18n";
import { z } from "zod";
import { msg, toErrors } from "@/lib/validation";
import { formatIQD } from "@/lib/utils";

export const invoiceStatuses = {
  unpaid: { get label() { return i18n.t("accountant:payments.status.unpaid"); }, className: "bg-muted text-muted-foreground" },
  partial: { get label() { return i18n.t("accountant:payments.status.partial"); }, className: "bg-warning/15 text-warning" },
  paid: { get label() { return i18n.t("accountant:payments.status.paid"); }, className: "bg-success/15 text-success" },
};

// ── استلام دفعة / استرجاع ─────────────────────────
// max: الأعلى المسموح (المتبقي بالاستلام، المدفوع بالاسترجاع)
// requireNote: سبب الاسترجاع إجباري
export function validatePayment(form, { max, requireNote }) {
  const schema = z.object({
    amount: z
      .string()
      .min(1, msg("accountant:payments.validation.amountRequired"))
      .pipe(
        z.coerce
          .number()
          .int(msg("accountant:payments.validation.integer"))
          .min(1, msg("accountant:payments.validation.positive"))
          .max(max, { error: () => i18n.t("accountant:payments.validation.max", { amount: formatIQD(max) }) }),
      ),
    note: requireNote
      ? z.string().trim().min(3, msg("accountant:payments.validation.reason"))
      : z.string().trim(),
  });
  const result = schema.safeParse(form);
  if (result.success) return { data: result.data, errors: {} };
  return { data: null, errors: toErrors(result.error.issues) };
}

// ── الخصم ─────────────────────────────────────────
// الصفر يلغي الخصم، وعندها لا يلزم سبب
export function validateDiscount(form, { max }) {
  const schema = z
    .object({
      amount: z
        .string()
        .min(1, msg("accountant:payments.validation.amountRequired"))
        .pipe(
          z.coerce
            .number()
            .int(msg("accountant:payments.validation.integer"))
            .max(max, { error: () => i18n.t("accountant:payments.validation.max", { amount: formatIQD(max) }) }),
        ),
      reason: z.string().trim(),
    })
    .refine((data) => data.amount === 0 || data.reason.length >= 3, {
      error: () => i18n.t("accountant:payments.validation.reason"),
      path: ["reason"],
    });
  const result = schema.safeParse(form);
  if (result.success) return { data: result.data, errors: {} };
  return { data: null, errors: toErrors(result.error.issues) };
}
