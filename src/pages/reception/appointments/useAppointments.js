import i18n from "@/i18n";
import { useState } from "react";
import { toast } from "sonner";
import { buildSlots, visitMinutes } from "@/lib/slots";
import { formatIQD } from "@/lib/utils";
import { initialPolicies } from "@/pages/admin/settings/useSettings";
import {
  doctorOptions,
  initialSchedules,
} from "@/pages/admin/schedules/useSchedules";

// الدمي داتا (تنحذف لما يجهز الباك إند)
const NOW = new Date("2026-12-02T09:00:00");
const CANCEL_WINDOW_HOURS = initialPolicies.cancelWindowHours; // من صفحة السياسات

const initialAppointments = [
  { id: 1, patient: "زينب كاظم", phone: "07802223344", doctorId: 3, date: "2026-12-02", time: "10:30", visitType: "followUp", paid: 30000, status: "booked" },
  { id: 2, patient: "علي حسن", phone: "07714445566", doctorId: 3, date: "2026-12-02", time: "11:00", visitType: "new", paid: 5000, status: "booked" },
  { id: 3, patient: "حسين علي", phone: "07701112233", doctorId: 1, date: "2026-12-05", time: "09:00", visitType: "new", paid: 0, status: "booked" },
  { id: 4, patient: "فاطمة حسن", phone: "07714445566", doctorId: 1, date: "2026-12-05", time: "09:30", visitType: "new", paid: 5000, status: "booked" },
  { id: 5, patient: "محمد جاسم", phone: "07903334455", doctorId: 2, date: "2026-12-06", time: "09:30", visitType: "followUp", paid: 20000, status: "booked" },
  { id: 6, patient: "زينب كاظم", phone: "07802223344", doctorId: 2, date: "2026-12-06", time: "10:00", visitType: "new", paid: 0, status: "booked" },
  { id: 7, patient: "حسين علي", phone: "07701112233", doctorId: 1, date: "2026-12-07", time: "16:30", visitType: "followUp", paid: 5000, status: "booked" },
  { id: 8, patient: "محمد جاسم", phone: "07903334455", doctorId: 2, date: "2026-12-08", time: "16:00", visitType: "new", paid: 0, status: "cancelled" },
];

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
    .map((a) => ({ ...a, doctor: doctorOptions.find((d) => d.id === a.doctorId) }))
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));

  const update = (id, changes) =>
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...changes } : a)),
    );

  // المواعيد الفاضية: نستثني موعد المريض نفسه لما نغيّره
  const durationOf = (doctorId, visitType) =>
    visitMinutes(doctorOptions.find((d) => d.id === Number(doctorId)), visitType);

  const getSlots = (doctorId, date, excludeId) => {
    const moving = appointments.find((a) => a.id === excludeId);
    return buildSlots({
      schedules: initialSchedules,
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
    doctors: doctorOptions,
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
