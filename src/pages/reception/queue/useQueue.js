import { useState } from "react";
import { toast } from "sonner";
import { initialPatients } from "@/pages/reception/patients/usePatients";

// الدمي داتا (تنحذف لما يجهز الباك إند)
export const doctors = [
  { id: 1, name: "د. أحمد الكربلائي", fee: 25000 },
  { id: 2, name: "د. سارة الحسيني", fee: 20000 },
  { id: 3, name: "د. علي الموسوي", fee: 30000 },
];

const initialTickets = [
  { id: 1, patient: "محمد جاسم", doctorId: 1, time: "09:00", isEmergency: false, status: "inConsult", arrivedAt: "08:50", paid: true },
  { id: 2, patient: "زينب كاظم", doctorId: 1, time: "09:15", isEmergency: false, status: "waiting", arrivedAt: "09:05", paid: true },
  { id: 3, patient: "فاطمة حسن", doctorId: 2, time: "09:30", isEmergency: false, status: "waiting", arrivedAt: "09:25", paid: false },
  { id: 4, patient: "حسين علي", doctorId: 1, time: "09:30", isEmergency: false, status: "booked", arrivedAt: null, paid: false },
  { id: 5, patient: "علي حسن", doctorId: 3, time: "10:00", isEmergency: false, status: "booked", arrivedAt: null, paid: false },
  { id: 6, patient: "سارة محمود", doctorId: 2, time: "08:30", isEmergency: false, status: "done", arrivedAt: "08:20", paid: true },
  { id: 7, patient: "كرار حيدر", doctorId: 3, time: "08:45", isEmergency: false, status: "noShow", arrivedAt: null, paid: false },
];

const ALL = "all";
const groupOrder = { inConsult: 0, waiting: 1, booked: 2, done: 3, noShow: 4 };

const nowTime = () => new Date().toTimeString().slice(0, 5);

// ترتيب الطابور: الطارئ أولًا، بعدين اللي عنده موعد حسب موعده، بعدين بدون موعد حسب وصوله
const compare = (a, b) => {
  if (a.status !== b.status) return groupOrder[a.status] - groupOrder[b.status];
  if (a.status === "waiting") {
    if (a.isEmergency !== b.isEmergency) return a.isEmergency ? -1 : 1;
    if (!!a.time !== !!b.time) return a.time ? -1 : 1;
    return (a.time ?? a.arrivedAt).localeCompare(b.time ?? b.arrivedAt);
  }
  return (a.time ?? a.arrivedAt ?? "").localeCompare(b.time ?? b.arrivedAt ?? "");
};

export function useQueue() {
  const [tickets, setTickets] = useState(initialTickets);
  const [doctorFilter, setDoctorFilter] = useState(ALL);
  const [walkInOpen, setWalkInOpen] = useState(false);
  const [payTarget, setPayTarget] = useState(null);
  const [noShowTarget, setNoShowTarget] = useState(null);

  const visible = tickets
    .filter((t) => doctorFilter === ALL || t.doctorId === Number(doctorFilter))
    .sort(compare);

  // الدور داخل طابور كل طبيب لحاله
  const positionOf = (ticket) =>
    visible
      .filter((t) => t.status === "waiting" && t.doctorId === ticket.doctorId)
      .findIndex((t) => t.id === ticket.id) + 1;
  const rows = visible.map((t) => ({
    ...t,
    doctor: doctors.find((d) => d.id === t.doctorId),
    position: t.status === "waiting" ? positionOf(t) : null,
  }));

  const count = (status) => visible.filter((t) => t.status === status).length;
  const counts = {
    booked: count("booked"),
    waiting: count("waiting"),
    inConsult: count("inConsult"),
    done: count("done"),
  };

  const update = (id, changes) =>
    setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, ...changes } : t)));

  // ── تسجيل وصول ────────────────────────────────
  const checkIn = (ticket) => {
    update(ticket.id, { status: "waiting", arrivedAt: nowTime() });
    toast.success(`تم تسجيل وصول ${ticket.patient}`);
  };

  // ── حالة طارئة ────────────────────────────────
  const markEmergency = (ticket) => {
    update(ticket.id, { isEmergency: true });
    toast.success("انتقل المريض لأول الطابور");
  };

  // ── غياب ──────────────────────────────────────
  const confirmNoShow = (ticket) => setNoShowTarget(ticket);
  const cancelNoShow = () => setNoShowTarget(null);
  const markNoShow = () => {
    update(noShowTarget.id, { status: "noShow" });
    setNoShowTarget(null);
    toast.success("تم تسجيل الغياب");
  };

  // ── استلام الدفع ──────────────────────────────
  const confirmPay = (ticket) => setPayTarget(ticket);
  const cancelPay = () => setPayTarget(null);
  const markPaid = () => {
    update(payTarget.id, { paid: true });
    setPayTarget(null);
    toast.success("تم استلام الدفع");
  };

  // ── مراجع بدون موعد ───────────────────────────
  const openWalkIn = () => setWalkInOpen(true);
  const closeWalkIn = () => setWalkInOpen(false);
  const saveWalkIn = (data) => {
    const patient = initialPatients.find((p) => p.id === Number(data.patientId));
    setTickets((prev) => [
      ...prev,
      {
        id: Date.now(),
        patient: patient.name,
        doctorId: Number(data.doctorId),
        time: null,
        isEmergency: data.isEmergency,
        status: "waiting",
        arrivedAt: nowTime(),
        paid: false,
      },
    ]);
    setWalkInOpen(false);
    toast.success("تمت إضافة المراجع للطابور");
  };

  return {
    ALL,
    doctors,
    patients: initialPatients,
    doctorFilter,
    setDoctorFilter,
    rows,
    counts,

    checkIn,
    markEmergency,

    noShowTarget,
    confirmNoShow,
    cancelNoShow,
    markNoShow,

    payTarget,
    confirmPay,
    cancelPay,
    markPaid,

    walkInOpen,
    openWalkIn,
    closeWalkIn,
    saveWalkIn,
  };
}
