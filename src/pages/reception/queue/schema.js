import { z } from "zod";

export const statuses = {
  booked: { label: "محجوز", className: "bg-muted text-muted-foreground" },
  waiting: { label: "بالانتظار", className: "bg-warning/15 text-warning" },
  inConsult: { label: "عند الطبيب", className: "bg-primary/10 text-primary" },
  done: { label: "انتهى", className: "bg-success/15 text-success" },
  noShow: { label: "غائب", className: "bg-destructive/10 text-destructive" },
};

// مراجع بدون موعد
export const walkInSchema = z.object({
  patientId: z.string().min(1, "اختر المريض"),
  doctorId: z.string().min(1, "اختر الطبيب"),
  isEmergency: z.boolean(),
});

export function validateWalkIn(form) {
  const result = walkInSchema.safeParse(form);
  if (result.success) return { data: result.data, errors: {} };

  const errors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (!errors[field]) errors[field] = issue.message;
  }
  return { data: null, errors };
}
