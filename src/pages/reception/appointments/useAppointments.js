import i18n from "@/i18n";
import { useState } from "react";
import { toast } from "sonner";
import { buildSlots, visitMinutes } from "@/lib/slots";
import { formatIQD } from "@/lib/utils";
import {
  NOW,
  appointments as seedAppointments,
  doctors,
  invoiceOfAppointment,
  paidOf,
  patientById,
  policies,
  schedules,
} from "@/data";

const CANCEL_WINDOW_HOURS = policies.cancelWindowHours; // من صفحة السياسات

// الموعد + المريض + المدفوع فعلًا (من السجل المالي)
const initialAppointments = seedAppointments.map((a) => {
  const patient = patientById(a.patientId);
  return {
    ...a,
    patient: patient.name,
    phone: patient.phone,
    paid: paidOf(invoiceOfAppointment(a.id).id),
  };
});

const ALL = "all";

const hoursUntil = (appointment) =>
  (new Date(`${appointment.date}T${appointment.time}:00`) - NOW) / 36e5;

export function useAppointments() {
  const [appointments, setAppointments] = useState(initialAppointments);
  const [doctorFilter, setDoctorFilter] = useState(ALL);
  const [dateFilter, setDateFilter] = useState("");
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [absenceOpen, setAbsenceOpen] = useState(false);

  const rows = appointments
    .filter((a) => doctorFilter === ALL || a.doctorId === Number(doctorFilter))
    .filter((a) => !dateFilter || a.date === dateFilter)
    .map((a) => ({ ...a, doctor: doctors.find((d) => d.id === a.doctorId) }))
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));

  const update = (id, changes) =>
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...changes } : a)),
    );

  // المواعيد الفاضية: نستثني موعد المريض نفسه لما نغيّره
  const durationOf = (doctorId, visitType) =>
    visitMinutes(doctors.find((d) => d.id === Number(doctorId)), visitType);

  const getSlots = (doctorId, date, excludeId) => {
    const moving = appointments.find((a) => a.id === excludeId);
    return buildSlots({
      schedules: schedules,
      doctorId,
      date,
      duration: durationOf(doctorId, moving.visitType),
      booked: appointments
        .filter(
          (a) =>
            a.id !== excludeId &&
            a.status !== "cancelled" &&
            a.doctorId === Number(doctorId) &&
            a.date === date,
        )
        .map((a) => ({ time: a.time, duration: durationOf(a.doctorId, a.visitType) })),
    });
  };

  // ── تغيير موعد ────────────────────────────────
  const openReschedule = (appointment) => setRescheduleTarget(appointment);
  const closeReschedule = () => setRescheduleTarget(null);
  const saveReschedule = (data) => {
    update(rescheduleTarget.id, { ...data, status: "booked" });
    setRescheduleTarget(null);
    toast.success(i18n.t("reception:appointments.toast.rescheduled"));
  };

  // ── إلغاء ─────────────────────────────────────
  const confirmCancel = (appointment) => setCancelTarget(appointment);
  const closeCancel = () => setCancelTarget(null);

  const isLate = cancelTarget ? hoursUntil(cancelTarget) < CANCEL_WINDOW_HOURS : false;
  const refund = cancelTarget && !isLate ? cancelTarget.paid : 0;
  const cancelMessage = !cancelTarget
    ? ""
    : isLate
      ? i18n.t(cancelTarget.paid ? "reception:appointments.cancelMsg.lateWithPaid" : "reception:appointments.cancelMsg.late", { hours: CANCEL_WINDOW_HOURS })
      : refund
        ? i18n.t("reception:appointments.cancelMsg.refund", { amount: formatIQD(refund) })
        : i18n.t("reception:appointments.cancelMsg.nothing");

  const cancelAppointment = () => {
    update(cancelTarget.id, { status: "cancelled", paid: 0 });
    setCancelTarget(null);
    toast.success(i18n.t("reception:appointments.toast.cancelled"));
  };

  // ── غياب أو تأخر طبيب ─────────────────────────
  const affectedBy = (doctorId, date) =>
    appointments.filter(
      (a) =>
        a.status === "booked" &&
        a.doctorId === Number(doctorId) &&
        a.date === date,
    );

  const openAbsence = () => setAbsenceOpen(true);
  const closeAbsence = () => setAbsenceOpen(false);
  const notifyPatients = ({ doctorId, date, kind }) => {
    const affected = affectedBy(doctorId, date);
    if (kind === "absent") {
      setAppointments((prev) =>
        prev.map((a) =>
          affected.some((x) => x.id === a.id) ? { ...a, status: "needsRebook" } : a,
        ),
      );
    }
    setAbsenceOpen(false);
    toast.success(i18n.t("reception:appointments.toast.notified", { count: affected.length }));
  };

  return {
    ALL,
    doctors,
    rows,
    doctorFilter,
    setDoctorFilter,
    dateFilter,
    setDateFilter,

    getSlots,
    rescheduleTarget,
    openReschedule,
    closeReschedule,
    saveReschedule,

    cancelTarget,
    cancelMessage,
    confirmCancel,
    closeCancel,
    cancelAppointment,

    absenceOpen,
    openAbsence,
    closeAbsence,
    affectedBy,
    notifyPatients,
  };
}
