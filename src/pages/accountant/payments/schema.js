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
  reversal: { label: "عملية عكسية", className: "bg-warning/15 text-warning" },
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

// ── عكس عملية مسجلة ──────────────────────────────
// الدفعة المسجلة ما تنمسح، تنعكس بعملية جديدة وسببها إجباري
// resultingPaid: المدفوع للفاتورة بعد العكس، لازم يبقى بين 0 والإجمالي
export function validateReverse(form, { resultingPaid, total }) {
  const errors = {};
  if (form.note.trim().length < 3) errors.note = "اكتب سبب العكس";
  if (resultingPaid < 0 || resultingPaid > total) {
    errors.general =
      "ما يصير تنعكس هذي العملية لأن المبلغ المدفوع للفاتورة راح يصير غير منطقي. اعكس العمليات اللاحقة عليها أول.";
  }
  if (Object.keys(errors).length) return { data: null, errors };
  return { data: { note: form.note.trim() }, errors: {} };
}
