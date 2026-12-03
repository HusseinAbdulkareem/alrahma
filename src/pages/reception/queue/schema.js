import { z } from "zod";
import { toErrors } from "@/lib/validation";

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
});

export function validateWalkIn(form) {
  const result = walkInSchema.safeParse(form);
  if (result.success) return { data: result.data, errors: {} };

  return { data: null, errors: toErrors(result.error.issues) };
}
