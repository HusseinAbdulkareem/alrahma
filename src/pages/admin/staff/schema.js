import { z } from "zod";

export const roles = [
  { value: "reception", label: "الاستقبال", hint: "الحجز وقائمة الانتظار" },
  { value: "doctor", label: "طبيب", hint: "الفحص والملف الطبي والوصفات" },
  { value: "lab", label: "المختبر", hint: "طلبات التحاليل ونتائجها" },
  { value: "pharmacy", label: "الصيدلية", hint: "صرف الوصفات" },
  { value: "accountant", label: "المحاسبة", hint: "الدفعات والتقارير المالية" },
];

const base = {
  name: z.string().trim().min(3, "الاسم مطلوب (3 أحرف على الأقل)"),
  phone: z
    .string()
    .trim()
    .regex(/^07\d{9}$/, "رقم الموبايل غير صحيح، مثال: 07701234567"),
  role: z.enum(
    roles.map((r) => r.value),
    { error: "اختر الدور" },
  ),
  isActive: z.boolean(),
};

const passwordRule = z.string().min(8, "كلمة المرور 8 أحرف على الأقل");

// إضافة: كلمة المرور مطلوبة | تعديل: اتركها فارغة إذا ما تريد تغييرها
const createSchema = z.object({ ...base, password: passwordRule });
const editSchema = z.object({
  ...base,
  password: z.union([z.literal(""), passwordRule]),
});

export function validateStaff(form, isEdit) {
  const result = (isEdit ? editSchema : createSchema).safeParse(form);
  if (result.success) return { data: result.data, errors: {} };

  const errors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (!errors[field]) errors[field] = issue.message;
  }
  return { data: null, errors };
}
