import i18n from "@/i18n";
import { z } from "zod";
import { msg, toErrors } from "@/lib/validation";

export const statuses = {
  pending: { get label() { return i18n.t("lab:requests.status.pending"); }, className: "bg-muted text-muted-foreground" },
  draft: { get label() { return i18n.t("lab:requests.status.draft"); }, className: "bg-warning/15 text-warning" },
  confirmed: { get label() { return i18n.t("lab:requests.status.confirmed"); }, className: "bg-success/15 text-success" },
  cancelled: { get label() { return i18n.t("lab:requests.status.cancelled"); }, className: "bg-destructive/10 text-destructive" },
};

export const MAX_FILE_MB = 10;
export const FILE_ACCEPT = ".pdf,.jpg,.jpeg,.png";

// النتيجة رقم (مثل السكر) أو ملف PDF / صورة (مثل الأشعة)
// isEdit: تعديل نتيجة مدخلة سابقاً، فالسبب إلزامي ويُحفظ في السجل
export function validateResult(form, { kind, isEdit }) {
  const schema = z.object({
    value:
      kind === "number"
        ? z
            .string()
            .min(1, msg("lab:requests.validation.value"))
            .pipe(z.coerce.number().min(0, msg("lab:requests.validation.negative")))
        : z.string(),
    fileName:
      kind === "file"
        ? z.string().regex(/\.(pdf|jpe?g|png)$/i, msg("lab:requests.validation.file"))
        : z.string(),
    reason: isEdit
      ? z.string().trim().min(3, msg("lab:requests.validation.reason"))
      : z.string(),
  });
  const result = schema.safeParse(form);
  if (result.success) return { data: result.data, errors: {} };
  return { data: null, errors: toErrors(result.error.issues) };
}

// ── طلب جديد يضيفه المختبر بنفسه (مثل مريض أتى بورقة تحليل) ──
export const EXTERNAL_DOCTOR = "external";

export const newRequestSchema = z.object({
  patientId: z.string().min(1, msg("lab:requests.validation.patient")),
  testKey: z.string().min(1, msg("lab:requests.validation.test")),
  doctorId: z.string().min(1, msg("lab:requests.validation.doctor")),
});

export function validateNewRequest(form) {
  const result = newRequestSchema.safeParse(form);
  if (result.success) return { data: result.data, errors: {} };
  return { data: null, errors: toErrors(result.error.issues) };
}
