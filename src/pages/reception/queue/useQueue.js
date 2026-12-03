import i18n from "@/i18n";
import { useState } from "react";
import { toast } from "sonner";
import {
  doctors as allDoctors,
  initialTickets,
  patients as allPatients,
} from "@/data";

// الطبيب بالطابور: الاسم والكشفية من جدول الأطباء
const doctors = allDoctors.map((d) => ({ id: d.id, name: d.name, fee: d.consultationFee }));

const ALL = "all";
const groupOrder = { inConsult: 0, waiting: 1, booked: 2, done: 3, noShow: 4 };

const nowTime = () => new Date().toTimeString().slice(0, 5);

// ترتيب الطابور: اللي عنده موعد حسب موعده، بعدين بدون موعد حسب وصوله
const compare = (a, b) => {
  if (a.status !== b.status) return groupOrder[a.status] - groupOrder[b.status];
  if (a.status === "waiting") {
    if (!!a.time !== !!b.time) return a.time ? -1 : 1;
    return (a.time ?? a.arrivedAt).localeCompare(b.time ?? b.arrivedAt);
  }
  return (a.time ?? a.arrivedAt ?? "").localeCompare(b.time ?? b.arrivedAt ?? "");
};

export function useQueue() {
  const [tickets, setTickets] = useState(initialTickets);
  const [doctorFilter, setDoctorFilter] = useState(ALL);
  const [walkInOpen, setWalkInOpen] = useState(false);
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
    toast.success(i18n.t("reception:queue.toast.arrived", { patient: ticket.patient }));
  };

  // ── غياب ──────────────────────────────────────
  const confirmNoShow = (ticket) => setNoShowTarget(ticket);
  const cancelNoShow = () => setNoShowTarget(null);
  const markNoShow = () => {
    update(noShowTarget.id, { status: "noShow" });
    setNoShowTarget(null);
    toast.success(i18n.t("reception:queue.toast.noShow"));
  };

  // ── مراجع بدون موعد ───────────────────────────
  const openWalkIn = () => setWalkInOpen(true);
  const closeWalkIn = () => setWalkInOpen(false);
  const saveWalkIn = (data) => {
    const patient = allPatients.find((p) => p.id === Number(data.patientId));
    setTickets((prev) => [
      ...prev,
      {
        id: Date.now(),
        appointmentId: null,
        patientId: patient.id,
        patient: patient.name,
        doctorId: Number(data.doctorId),
        time: null,
        status: "waiting",
        arrivedAt: nowTime(),
        paid: false,
      },
    ]);
    setWalkInOpen(false);
    toast.success(i18n.t("reception:queue.toast.walkIn"));
  };

  return {
    ALL,
    doctors,
    patients: allPatients,
    doctorFilter,
    setDoctorFilter,
    rows,
    counts,

    checkIn,

    noShowTarget,
    confirmNoShow,
    cancelNoShow,
    markNoShow,

    walkInOpen,
    openWalkIn,
    closeWalkIn,
    saveWalkIn,
  };
}
