import {
  NOW_TIME,
  TODAY,
  doctorById,
  policies,
  schedules,
  visitMinutes,
  visits,
} from "@/data";
import { addDays, dayCodeOf, fromMinutes, parseISO, toMinutes } from "@/lib/dates";

// حالة العرض: حالة التذكرة (طابور اليوم) إن وجدت وإلا حالة الحجز
export function displayStatus(appt, tickets) {
  if (appt.status === "cancelled") return "cancelled";
  const ticket = tickets.find((t) => t.appointmentId === appt.id);
  return ticket ? ticket.status : appt.status;
}

const ACTIVE = ["booked", "waiting", "inConsult"];

export const isActive = (appt, tickets) =>
  ACTIVE.includes(displayStatus(appt, tickets)) && appt.date >= TODAY;

const byDateTime = (a, b) => (a.date + a.time).localeCompare(b.date + b.time);
export const sortAsc = (list) => [...list].sort(byDateTime);
export const sortDesc = (list) => [...list].sort((a, b) => byDateTime(b, a));

// الساعات المتبقية على الموعد (للقفل قبل الموعد بوقت قصير)
export function hoursUntil(appt) {
  const [h, m] = appt.time.split(":").map(Number);
  const at = parseISO(appt.date);
  at.setHours(h, m, 0, 0);
  const [nh, nm] = NOW_TIME.split(":").map(Number);
  const now = parseISO(TODAY);
  now.setHours(nh, nm, 0, 0);
  return (at - now) / 36e5;
}

export const canModify = (appt, tickets) =>
  displayStatus(appt, tickets) === "booked" && hoursUntil(appt) >= policies.cancelWindowHours;

// موقعك بالطابور وكم قبلك (الطابور لكل طبيب)
export function queueInfo(appt, appointments, tickets) {
  const status = displayStatus(appt, tickets);
  if (status === "inConsult") return { kind: "inConsult" };
  if (status === "done") return { kind: "done" };
  if (status !== "waiting") return { kind: "booked" };
  const mine = tickets.find((t) => t.appointmentId === appt.id);
  const ahead = tickets.filter((t) => {
    if (t.id === mine.id || !["waiting", "inConsult"].includes(t.status)) return false;
    const a = appointments.find((x) => x.id === t.appointmentId);
    return a && a.doctorId === appt.doctorId && a.date === TODAY && a.time < appt.time;
  }).length;
  const doctor = doctorById(appt.doctorId);
  return { kind: "waiting", position: ahead + 1, ahead, waitMin: ahead * doctor.followUpMinutes };
}

// نوع الزيارة: كشف جديد إذا ما سبق وراجع هذا الطبيب
export const visitTypeFor = (patientId, doctorId) =>
  visits.some((v) => v.patientId === patientId && v.doctorId === doctorId) ? "followUp" : "new";

// الأوقات الفاضية ليوم معين عند طبيب (بدون تداخل مع المحجوز)
export function slotsFor({ doctor, date, visitType, appointments }) {
  const dur = visitMinutes(doctor, visitType);
  const taken = appointments
    .filter((a) => a.doctorId === doctor.id && a.date === date && a.status !== "cancelled")
    .map((a) => {
      const start = toMinutes(a.time);
      return [start, start + visitMinutes(doctor, a.visitType)];
    });
  const nowMin = toMinutes(NOW_TIME);
  const result = [];
  schedules
    .filter((s) => s.doctorId === doctor.id && s.day === dayCodeOf(date))
    .forEach((s) => {
      for (let t = toMinutes(s.from); t + dur <= toMinutes(s.to); t += dur) {
        const overlaps = taken.some(([a, b]) => t < b && t + dur > a);
        const past = date === TODAY && t <= nowMin;
        if (!overlaps && !past) result.push(fromMinutes(t));
      }
    });
  return result;
}

// الأيام المتاحة للحجز (حسب مدة الحجز المسبق بالسياسة)
export function availableDays({ doctor, visitType, appointments }) {
  const days = [];
  for (let i = 0; i <= policies.bookingAheadDays; i++) {
    const date = addDays(TODAY, i);
    const count = slotsFor({ doctor, date, visitType, appointments }).length;
    if (count > 0) days.push({ date, count });
  }
  return days;
}
