import { z } from "zod";

export const statuses = {
  ready: { label: "بانتظار الصرف", className: "bg-warning/15 text-warning" },
  dispensed: { label: "مصروفة", className: "bg-success/15 text-success" },
  expired: { label: "منتهية", className: "bg-destructive/10 text-destructive" },
};

// ── صرف وصفة ─────────────────────────────────────
// الوصفة تنصرف مرة وحدة، فنسجل الكمية اللي انصرفت فعلًا لكل دواء (ممكن أقل إذا ما متوفر)
// items: أدوية الوصفة { id, name, qty }
export function validateDispense(form, items) {
  const shape = Object.fromEntries(
    items.map((item) => [
      String(item.id),
      z
        .string()
        .min(1, "اكتب الكمية")
        .pipe(
          z.coerce
            .number()
            .int("الكمية لازم تكون رقم صحيح")
            .min(0, "الكمية ما تكون بالسالب")
            .max(item.qty, `أكثر كمية بالوصفة ${item.qty}`),
        ),
    ]),
  );
  const schema = z.object(shape).refine(
    (values) => Object.values(values).some((qty) => qty > 0),
    { path: ["general"], message: "لازم تصرف دواء واحد على الأقل" },
  );

  const result = schema.safeParse(form);
  if (result.success) return { data: result.data, errors: {} };

  const errors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (!errors[field]) errors[field] = issue.message;
  }
  return { data: null, errors };
}
