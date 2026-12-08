"use client";

import { useState } from "react";
import { useAction, useApi } from "@/lib/query";

export const STEPS = ["who", "doctor", "when", "review"];

// old: الموعد المراد تغييره (يبقى المريض والطبيب كما هما)
export function useBooking({ family, doctors, policies, old }) {
  const { run, pending } = useAction();
  const holder = family.find((p) => p.relation === "self") ?? family[0];

  const [step, setStep] = useState(old ? 2 : 0);
  const [patientId, setPatientId] = useState(old?.patientId ?? holder.patientId);
  const [doctorId, setDoctorId] = useState(old?.doctorId ?? null);
  const [date, setDate] = useState(null);
  const [time, setTime] = useState(null);
  const [payMode, setPayMode] = useState("online");
  const [done, setDone] = useState(null);

  const patient = family.find((p) => p.patientId === patientId);
  const doctor = doctors.find((d) => d.id === doctorId);

  // الأيام والأوقات ونوع الزيارة يحسبها الخادم
  const availability = useApi(
    `patient/doctors/${doctorId}/availability`,
    { patientId, appointmentId: old?.id },
    { enabled: !!doctorId && !done },
  );
  const days = availability.data?.days ?? [];
  const slots = days.find((d) => d.date === date)?.slots ?? [];
  // وقت حُجز أثناء الاختيار لا يبقى محددًا
  const freeTime = slots.includes(time) ? time : null;

  // كثير الغياب لا يحجز دون دفع. ومقدّم صفر يعني لا شيء يُختار
  const mustPayOnline = patient.noShowCount >= policies.noShowLimit;
  const hasDeposit = policies.depositAmount > 0;
  const effectivePay = mustPayOnline ? "online" : hasDeposit ? payMode : "clinic";

  const resetTime = () => {
    setDate(null);
    setTime(null);
  };

  const confirm = () =>
    run(
      old
        ? { method: "PATCH", path: `patient/appointments/${old.id}`, body: { date, time }, done: setDone }
        : {
            path: "patient/appointments",
            body: { patientId, doctorId, date, time, payMode: effectivePay },
            done: (appointment) => {
              // صفحة الدفع على الخادم، وبعدها يعود المراجع إلى الموقع
              if (appointment.paymentUrl) window.location.assign(appointment.paymentUrl);
              else setDone(appointment);
            },
          },
    );

  return {
    firstStep: old ? 2 : 0,
    step,
    next: () => setStep((s) => Math.min(s + 1, STEPS.length - 1)),
    prev: () => setStep((s) => s - 1),
    canNext: (step === 0 && !!patientId) || (step === 1 && !!doctor) || (step === 2 && !!freeTime),
    patient,
    patientId,
    pickPatient: (id) => {
      setPatientId(id);
      resetTime();
    },
    doctor,
    doctorId,
    pickDoctor: (id) => {
      setDoctorId(id);
      resetTime();
    },
    availability,
    visitType: availability.data?.visitType,
    days,
    date,
    pickDate: (value) => {
      setDate(value);
      setTime(null);
    },
    slots,
    time: freeTime,
    setTime,
    payMode: effectivePay,
    setPayMode,
    mustPayOnline,
    hasDeposit,
    pending,
    confirm,
    done,
  };
}
