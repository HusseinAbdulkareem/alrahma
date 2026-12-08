import i18n from "@/i18n";
import { z } from "zod";
import { today } from "@/lib/utils";
import { msg, toErrors } from "@/lib/validation";

export const visitTypes = [
  { value: "new", get label() { return i18n.t("reception:booking.visitTypes.new"); } },
  { value: "followUp", get label() { return i18n.t("reception:booking.visitTypes.followUp"); } },
];

export const bookingSchema = z.object({
  patientId: z.string().min(1, msg("reception:validation.patient")),
  doctorId: z.string().min(1, msg("reception:validation.doctor")),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, msg("reception:booking.validation.date"))
    .refine((d) => d >= today(), msg("reception:booking.validation.past")),
  visitType: z.enum(
    visitTypes.map((v) => v.value),
    { error: () => i18n.t("reception:booking.validation.visitType") },
  ),
  time: z.string().regex(/^\d{2}:\d{2}$/, msg("reception:booking.validation.time")),
});

export function validateBooking(form) {
  const result = bookingSchema.safeParse(form);
  if (result.success) return { data: result.data, errors: {} };

  return { data: null, errors: toErrors(result.error.issues) };
}
