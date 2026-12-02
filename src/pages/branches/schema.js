import { z } from "zod";

export const branchSchema = z.object({
  name: z.string().trim().min(3, "اسم الفرع مطلوب (3 أحرف على الأقل)"),
  address: z.string().trim().min(3, "العنوان مطلوب"),
  phone: z
    .string()
    .trim()
    .regex(/^07\d{9}$/, "رقم الموبايل غير صحيح، مثال: 07701234567"),
  isActive: z.boolean(),
});

export function validateBranch(form) {
  const result = branchSchema.safeParse(form);
  if (result.success) return { data: result.data, errors: {} };

  const errors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (!errors[field]) errors[field] = issue.message;
  }
  return { data: null, errors };
}
