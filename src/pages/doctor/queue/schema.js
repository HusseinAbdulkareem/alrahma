import i18n from "@/i18n";
import { z } from "zod";
import { msg, toErrors } from "@/lib/validation";

const itemSchema = z.object({
  // الدواء يُختار من كتالوج الصيدلية، فلا يُكتب
  medicineId: z.number({ error: () => i18n.t("doctor:validation.drugName") }).int(),
  name: z.string(),
  dose: z.string().trim(),
  qty: z
    .string()
    .min(1, msg("doctor:validation.qty"))
    .pipe(
      z.coerce
        .number()
        .int(msg("doctor:validation.qtyInteger"))
        .min(1, msg("doctor:validation.qtyPositive")),
    ),
});

const consultationSchema = z.object({
  complaint: z.string().trim(),
  diagnosis: z.string().trim().min(3, msg("doctor:validation.diagnosis")),
  notes: z.string().trim(),
  items: z.array(itemSchema),
  testKeys: z.array(z.string()),
});

const visitSchema = z.object({
  complaint: z.string().trim(),
  diagnosis: z.string().trim().min(3, msg("doctor:validation.diagnosis")),
  notes: z.string().trim(),
  reason: z.string().trim().min(3, msg("doctor:validation.reason")),
});

// صف الدواء الفارغ بالكامل يُتجاهل (لا يُعد خطأ)
const filled = (items) => items.filter((i) => i.medicineId || i.dose.trim() || i.qty);

const validate = (schema, value) => {
  const result = schema.safeParse(value);
  if (result.success) return { data: result.data, errors: {} };

  const errors = {};
  for (const issue of result.error.issues) {
    // أخطاء صف الدواء: items.<index>.<field>
    const key = issue.path.join(".");
    if (!errors[key]) errors[key] = issue.message;
  }
  return { data: null, errors };
};

export const validateConsultation = (form) =>
  validate(consultationSchema, { ...form, items: filled(form.items) });

export const validatePrescription = (items) =>
  validate(
    z.object({ items: z.array(itemSchema).min(1, msg("doctor:validation.oneDrug")) }),
    { items: filled(items) },
  );

export function validateVisit(form) {
  const result = visitSchema.safeParse(form);
  if (result.success) return { data: result.data, errors: {} };
  return { data: null, errors: toErrors(result.error.issues) };
}

export const emptyItem = () => ({ key: crypto.randomUUID(), medicineId: null, name: "", dose: "", qty: "" });
export const emptyConsultation = () => ({
  complaint: "",
  diagnosis: "",
  notes: "",
  items: [emptyItem()],
  testKeys: [],
});
