import i18n from "@/i18n";
import { useState } from "react";
import { toast } from "sonner";
import {
  TODAY,
  appointments,
  doctorById,
  doctors,
  patients,
  schedules,
} from "@/data";
import { buildSlots, visitMinutes } from "@/lib/slots";
import { validateBooking } from "./schema";

// المواعيد المحجوزة سابقًا (غير الملغية) مع مدة كل موعد، من جدول المواعيد
const initialTaken = appointments
  .filter((a) => a.status !== "cancelled")
  .map((a) => ({
    doctorId: a.doctorId,
    date: a.date,
    time: a.time,
    duration: visitMinutes(doctorById(a.doctorId), a.visitType),
  }));


const emptyForm = {
  patientId: "",
  doctorId: "",
  date: TODAY,
  visitType: "new",
  time: "",
};

export function useBooking() {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [taken, setTaken] = useState(initialTaken);

  const setField = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
      // تغيير الطبيب أو التاريخ أو نوع الزيارة يلغي الموعد المختار (المدة تتغير)
      ...(["doctorId", "date", "visitType"].includes(field) ? { time: "" } : {}),
    }));
    setErrors((prev) => ({ ...prev, [field]: undefined, time: undefined }));
  };

  const doctor = doctorById(form.doctorId);
  const duration = doctor ? visitMinutes(doctor, form.visitType) : 0;

  // المواعيد من دوام الطبيب بذلك اليوم
  const { slots, hasShift } = buildSlots({
    schedules: schedules,
    doctorId: form.doctorId,
    date: form.date,
    duration,
    booked: taken.filter(
      (t) => t.doctorId === Number(form.doctorId) && t.date === form.date,
    ),
  });

  const fee = doctor ? doctor.consultationFee : 0;

  const submit = (e) => {
    e.preventDefault();
    const { data, errors } = validateBooking(form);
    if (!data) {
      setErrors(errors);
      return;
    }
    const chosen = slots.find((s) => s.time === data.time);
    if (!chosen || chosen.taken) {
      setErrors({ time: i18n.t("reception:booking.toast.taken") });
      return;
    }
    setTaken((prev) => [
      ...prev,
      { doctorId: Number(data.doctorId), date: data.date, time: data.time, duration },
    ]);
    setForm((prev) => ({ ...emptyForm, doctorId: prev.doctorId, date: prev.date }));
    setErrors({});
    toast.success(i18n.t("reception:booking.toast.booked"));
  };

  return {
    form,
    errors,
    setField,
    submit,
    patients,
    doctors,
    slots,
    hasShift,
    fee,
    duration,
  };
}
