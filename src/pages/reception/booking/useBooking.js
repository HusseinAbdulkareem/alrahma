import i18n from "@/i18n";
import { useState } from "react";
import { toast } from "sonner";
import {
  doctorOptions,
  initialSchedules,
} from "@/pages/admin/schedules/useSchedules";
import { buildSlots, visitMinutes } from "@/lib/slots";
import { initialPatients } from "@/pages/reception/patients/usePatients";
import { TODAY, validateBooking } from "./schema";

// الدمي داتا (تنحذف لما يجهز الباك إند)
const doctorFees = { 1: 25000, 2: 20000, 3: 30000 };

// مواعيد محجوزة سابقًا (مع مدة كل موعد)
const initialTaken = [
  { doctorId: 1, date: "2026-12-05", time: "09:00", duration: 30 },
  { doctorId: 1, date: "2026-12-05", time: "09:30", duration: 15 },
  { doctorId: 3, date: "2026-12-02", time: "10:00", duration: 30 },
  { doctorId: 3, date: "2026-12-02", time: "10:30", duration: 30 },
];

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

  const doctor = doctorOptions.find((d) => d.id === Number(form.doctorId));
  const duration = doctor ? visitMinutes(doctor, form.visitType) : 0;

  // المواعيد من دوام الطبيب بذلك اليوم
  const { slots, hasShift } = buildSlots({
    schedules: initialSchedules,
    doctorId: form.doctorId,
    date: form.date,
    duration,
    booked: taken.filter(
      (t) => t.doctorId === Number(form.doctorId) && t.date === form.date,
    ),
  });

  const fee = form.doctorId ? doctorFees[form.doctorId] : 0;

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
    patients: initialPatients,
    doctors: doctorOptions,
    slots,
    hasShift,
    fee,
    duration,
  };
}
