import { z } from "zod";

export const statuses = {
  pending: { label: "بانتظار النتيجة", className: "bg-muted text-muted-foreground" },
  draft: { label: "بانتظار التأكيد", className: "bg-warning/15 text-warning" },
  confirmed: { label: "مؤكدة", className: "bg-success/15 text-success" },
};

export const MAX_FILE_MB = 10;
export const FILE_ACCEPT = ".pdf,.jpg,.jpeg,.png";

const toErrors = (issues) => {
  const errors = {};
  for (const issue of issues) {
    const field = issue.path[0];
    if (!errors[field]) errors[field] = issue.message;
  }
  return errors;
};

// النتيجة رقم (مثل السكر) أو ملف PDF / صورة (مثل الأشعة)
// isEdit: تعديل نتيجة مدخلة سابقًا، فالسبب إجباري ويتسجل بالسجل
export function validateResult(form, { kind, isEdit }) {
  const schema = z.object({
    value:
      kind === "number"
        ? z
            .string()
            .min(1, "اكتب القيمة")
            .pipe(z.coerce.number().min(0, "القيمة ما تكون بالسالب"))
        : z.string(),
    fileName:
      kind === "file"
        ? z.string().regex(/\.(pdf|jpe?g|png)$/i, "اختر ملف PDF أو صورة")
        : z.string(),
    reason: isEdit
      ? z.string().trim().min(3, "اكتب سبب التعديل")
      : z.string(),
  });
  const result = schema.safeParse(form);
  if (result.success) return { data: result.data, errors: {} };
  return { data: null, errors: toErrors(result.error.issues) };
}

// ── طلب جديد يضيفه المختبر بنفسه (مثل مريض جاي بورقة تحليل) ──
export const EXTERNAL_DOCTOR = "external";

export const newRequestSchema = z.object({
  patientId: z.string().min(1, "اختر المريض"),
  testKey: z.string().min(1, "اختر التحليل"),
  doctorId: z.string().min(1, "اختر الطبيب أو طلب من خارج المجمع"),
});

export function validateNewRequest(form) {
  const result = newRequestSchema.safeParse(form);
  if (result.success) return { data: result.data, errors: {} };
  return { data: null, errors: toErrors(result.error.issues) };
}
