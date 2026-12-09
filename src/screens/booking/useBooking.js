import { useState } from "react";
import { useRouter } from "expo-router";
import { pay } from "@/lib/payment";
import { useAction, useApi } from "@/lib/query";

export const STEPS = ["who", "doctor", "when", "review"];

export function useBooking({ family, doctors, policies, old }) {
  const router = useRouter();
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

  const availability = useApi(
    `patient/doctors/${doctorId}/availability`,
    { patientId, appointmentId: old?.id },
    { enabled: !!doctorId && !done },
  );
  const days = availability.data?.days ?? [];
  const slots = days.find((d) => d.date === date)?.slots ?? [];
  const freeTime = slots.includes(time) ? time : null;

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
            done: async (appointment) => {
              if (!appointment.paymentUrl) return setDone(appointment);
              await pay(appointment.paymentUrl);
              router.replace("/appointments");
            },
          },
    );

  return {
    isReschedule: !!old,
    step,
    next: () => setStep((s) => Math.min(s + 1, STEPS.length - 1)),
    prev: () => setStep((s) => Math.max(s - 1, 0)),
    canNext: (step === 0 && !!patientId) || (step === 1 && !!doctor) || (step === 2 && !!freeTime) || step === 3,
    patient,
    patientId,
    pickPatient: (id) => {
      setPatientId(id);
      resetTime();
    },
    family,
    doctors,
    doctor,
    doctorId,
    pickDoctor: (id) => {
      setDoctorId(id);
      resetTime();
    },
    availability,
    visitType: availability.data?.visitType ?? "new",
    days,
    date,
    pickDate: (value) => {
      setDate(value);
      setTime(null);
    },
    slots,
    time,
    setTime,
    payMode: effectivePay,
    setPayMode,
    mustPayOnline,
    hasDeposit,
    depositAmount: policies.depositAmount,
    cancelWindowHours: policies.cancelWindowHours,
    pending,
    confirm,
    done,
  };
}
