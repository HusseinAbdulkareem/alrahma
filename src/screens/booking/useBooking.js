import { useMemo, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { doctorById, doctors, policies } from "@/data";
import { availableDays, slotsFor, visitTypeFor } from "@/lib/appointments";
import { useApp } from "@/lib/store";

export const STEPS = ["who", "doctor", "when", "review"];

export function useBooking() {
  const { reschedule } = useLocalSearchParams();
  const { appointments, addAppointment, cancelAppointment, family, holder, patientById } = useApp();
  const old = reschedule ? appointments.find((a) => String(a.id) === String(reschedule)) : null;

  // عند تغيير الموعد: الشخص والطبيب محددين ونبدأ من اختيار الوقت
  const [step, setStep] = useState(old ? 2 : 0);
  const [patientId, setPatientId] = useState(old?.patientId ?? holder.id);
  const [doctorId, setDoctorId] = useState(old?.doctorId ?? null);
  const [date, setDate] = useState(null);
  const [time, setTime] = useState(null);
  const [payMode, setPayMode] = useState("online");
  const [done, setDone] = useState(false);

  const doctor = doctorId ? doctorById(doctorId) : null;
  const patient = patientById(patientId);
  const visitType = doctor ? visitTypeFor(patientId, doctorId) : "new";
  const mustPayOnline = patient.noShowCount >= policies.noShowLimit;

  // الأيام والأوقات المتاحة تُحسب من الدوام ناقص المحجوز (نستثني موعدنا القديم عند التغيير)
  const others = useMemo(() => appointments.filter((a) => a.id !== old?.id), [appointments, old]);
  const days = useMemo(
    () => (doctor ? availableDays({ doctor, visitType, appointments: others }) : []),
    [doctor, visitType, others],
  );
  const slots = useMemo(
    () => (doctor && date ? slotsFor({ doctor, date, visitType, appointments: others }) : []),
    [doctor, date, visitType, others],
  );

  const canNext =
    (step === 0 && !!patientId) ||
    (step === 1 && !!doctorId) ||
    (step === 2 && !!date && !!time) ||
    step === 3;

  const pickDoctor = (id) => {
    setDoctorId(id);
    setDate(null);
    setTime(null);
  };
  const pickPatient = (id) => {
    setPatientId(id);
    setDate(null);
    setTime(null);
  };
  const pickDate = (d) => {
    setDate(d);
    setTime(null);
  };

  const next = () => setStep((s) => Math.min(s + 1, STEPS.length - 1));
  const prev = () => setStep((s) => Math.max(s - 1, 0));

  const effectivePay = mustPayOnline ? "online" : payMode;
  const confirm = () => {
    const paid = old ? old.paid : effectivePay === "online" ? policies.depositAmount : 0;
    if (old) cancelAppointment(old.id);
    addAppointment({ patientId, doctorId, date, time, visitType, paid });
    setDone(true);
  };

  return {
    isReschedule: !!old,
    step,
    next,
    prev,
    canNext,
    patientId,
    pickPatient,
    patient,
    family,
    doctors,
    doctor,
    pickDoctor,
    visitType,
    days,
    date,
    pickDate,
    slots,
    time,
    setTime,
    payMode: effectivePay,
    setPayMode,
    mustPayOnline,
    confirm,
    done,
  };
}
