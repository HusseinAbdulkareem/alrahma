import { useState } from "react";
import { useAction, useApi, useClinicDoctors } from "@/lib/query";
import { today } from "@/lib/utils";
import { validateBooking } from "./schema";

const emptyForm = () => ({
  patient: null,
  doctorId: "",
  date: today(),
  visitType: "new",
  time: "",
});

export function useBooking() {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const doctors = useClinicDoctors();
  const { run, pending } = useAction();

  // الأوقات من دوام الطبيب بعد حذف المحجوز، يحسبها الخادم
  const day = useApi(
    `reception/doctors/${form.doctorId}/slots`,
    { date: form.date, visitType: form.visitType },
    { enabled: !!form.doctorId, refetchInterval: 30000 },
  ).data;

  const setField = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
      // تغيير الطبيب أو التاريخ أو نوع الزيارة يلغي الوقت المختار (المدة تتغير)
      ...(["doctorId", "date", "visitType"].includes(field) ? { time: "" } : {}),
    }));
    setErrors((prev) => ({
      ...prev,
      [field === "patient" ? "patientId" : field]: undefined,
      time: undefined,
    }));
  };

  const submit = (e) => {
    e.preventDefault();
    const { data, errors } = validateBooking({
      ...form,
      patientId: form.patient ? String(form.patient.id) : "",
    });
    if (!data) {
      setErrors(errors);
      return;
    }
    run({
      url: "reception/appointments",
      body: data,
      done: () => {
        setForm((prev) => ({ ...emptyForm(), doctorId: prev.doctorId, date: prev.date }));
        setErrors({});
      },
    });
  };

  const undoAbsence = () =>
    run({
      method: "delete",
      url: "reception/absences",
      body: { doctorId: form.doctorId, date: form.date },
    });

  return { form, errors, setField, submit, undoAbsence, pending, doctors, day };
}
