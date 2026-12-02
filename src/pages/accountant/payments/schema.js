import { z } from "zod";
import { formatIQD } from "@/lib/utils";

export const invoiceStatuses = {
  unpaid: { label: "غير مدفوع", className: "bg-muted text-muted-foreground" },
  partial: { label: "مدفوع جزئيًا", className: "bg-warning/15 text-warning" },
  paid: { label: "مدفوع", className: "bg-success/15 text-success" },
};

export const entryKinds = {
  payment: { label: "دفعة", className: "bg-success/15 text-success" },
  refund: { label: "استرجاع", className: "bg-destructive/10 text-destructive" },
};

const toErrors = (issues) => {
  const errors = {};
  for (const issue of issues) {
    const field = issue.path[0];
    if (!errors[field]) errors[field] = issue.message;
  }
  return errors;
};

// ── استلام دفعة / استرجاع ─────────────────────────
// max: الأعلى المسموح (المتبقي بالاستلام، المدفوع بالاسترجاع)
// requireNote: سبب الاسترجاع إجباري
export function validatePayment(form, { max, requireNote }) {
  const schema = z.object({
    amount: z
      .string()
      .min(1, "اكتب المبلغ")
      .pipe(
        z.coerce
          .number()
          .int("المبلغ لازم يكون رقم صحيح")
          .min(1, "المبلغ لازم يكون أكثر من صفر")
          .max(max, `المبلغ ما يزيد عن ${formatIQD(max)}`),
      ),
    note: requireNote
      ? z.string().trim().min(3, "اكتب السبب")
      : z.string().trim(),
  });
  const result = schema.safeParse(form);
  if (result.success) return { data: result.data, errors: {} };
  return { data: null, errors: toErrors(result.error.issues) };
}
