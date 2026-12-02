import { useState } from "react";
import { toast } from "sonner";
import {
  doctorOptions,
  initialSchedules,
} from "@/pages/admin/schedules/useSchedules";
import { initialPatients } from "@/pages/reception/patients/usePatients";
import { TODAY, payModes, validateBooking } from "./schema";

// الدمي داتا (تنحذف لما يجهز الباك إند)
const doctorFees = { 1: 25000, 2: 20000, 3: 30000 };
const DEPOSIT = 5000; // مبلغ المقدّم من صفحة السياسات
const SLOT_MINUTES = 15; // تجريبي: ثابت لحد ما تتحدد مدة الكشف لكل طبيب

// مواعيد محجوزة سابقًا: "الطبيب|التاريخ|الوقت"
const initialTaken = [
  "1|2026-12-05|09:00",
  "1|2026-12-05|09:15",
  "3|2026-12-02|10:00",
  "3|2026-12-02|10:30",
];

const dayKeys = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

const toMinutes = (time) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};
const toTime = (minutes) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

const emptyForm = {
  patientId: "",
  doctorId: "",
  date: TODAY,
  visitType: "new",
  time: "",
  payMode: "later",
};

export function useBooking() {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [taken, setTaken] = useState(initialTaken);

  const setField = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
      // تغيير الطبيب أو التاريخ يلغي الموعد المختار
      ...(field === "doctorId" || field === "date" ? { time: "" } : {}),
    }));
    setErrors((prev) => ({ ...prev, [field]: undefined, time: undefined }));
  };

  // المواعيد من دوام الطبيب بذلك اليوم
  const dayKey = form.date ? dayKeys[new Date(`${form.date}T12:00:00`).getDay()] : null;
  const shifts = form.doctorId
    ? initialSchedules.filter(
        (s) => s.doctorId === Number(form.doctorId) && s.day === dayKey,
      )
    : [];
  const slots = shifts.flatMap((shift) => {
    const result = [];
    for (let t = toMinutes(shift.from); t + SLOT_MINUTES <= toMinutes(shift.to); t += SLOT_MINUTES) {
      const time = toTime(t);
      result.push({
        time,
        taken: taken.includes(`${form.doctorId}|${form.date}|${time}`),
      });
    }
    return result;
  });
  const hasShift = shifts.length > 0;

  const fee = form.doctorId ? doctorFees[form.doctorId] : 0;
  const payNow = { later: 0, deposit: DEPOSIT, full: fee }[form.payMode];

  const submit = (e) => {
    e.preventDefault();
    const { data, errors } = validateBooking(form);
    if (!data) {
      setErrors(errors);
      return;
    }
    const key = `${data.doctorId}|${data.date}|${data.time}`;
    if (taken.includes(key)) {
      setErrors({ time: "هذا الموعد انحجز قبل لحظات، اختر موعد ثاني" });
      return;
    }
    setTaken((prev) => [...prev, key]);
    setForm((prev) => ({ ...emptyForm, doctorId: prev.doctorId, date: prev.date }));
    setErrors({});
    toast.success("تم حجز الموعد");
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
    payNow,
    payModes,
  };
}
