import { useState } from "react";
import {
  doctors,
  initialTickets,
  invoiceOfAppointment,
  paidOf,
  patients,
  totalOf,
} from "@/data";
import { REVENUE_PERIODS, buildRevenueSeries } from "@/lib/revenue";

// اليوم حسب الطبيب: من طابور اليوم وفواتير مواعيده
const todayRows = () =>
  doctors.map((doctor) => {
    const tickets = initialTickets.filter((t) => t.doctorId === doctor.id);
    const invoices = tickets
      .map((t) => invoiceOfAppointment(t.appointmentId))
      .filter(Boolean);
    return {
      id: doctor.id,
      doctor: doctor.name,
      patients: tickets.filter((t) => ["waiting", "inConsult", "done"].includes(t.status)).length,
      booked: tickets.length,
      waiting: tickets.filter((t) => t.status === "waiting").length,
      expected: invoices.reduce((total, i) => total + totalOf(i), 0),
      collected: invoices.reduce((total, i) => total + paidOf(i.id), 0),
    };
  });

// الأكثر غيابًا: من عدّاد الغياب بملف المريض
const noShowPatients = patients
  .filter((p) => p.noShowCount >= 2)
  .sort((a, b) => b.noShowCount - a.noShowCount)
  .map((p) => ({ id: p.id, name: p.name, phone: p.phone, missed: p.noShowCount }));

const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);

export function useHome() {
  const rows = todayRows();
  const [revenuePeriod, setRevenuePeriod] = useState(REVENUE_PERIODS[0].value);

  const stats = {
    patients: sum(rows, "patients"),
    booked: sum(rows, "booked"),
    waiting: sum(rows, "waiting"),
    expected: sum(rows, "expected"),
    collected: sum(rows, "collected"),
  };

  const revenueSeries = buildRevenueSeries(revenuePeriod, stats);

  return {
    stats,
    revenuePeriod,
    setRevenuePeriod,
    revenuePeriods: REVENUE_PERIODS,
    revenueSeries,
    revenueExpected: sum(revenueSeries, "expected"),
    revenueCollected: sum(revenueSeries, "collected"),
    rows,
    noShowPatients,
  };
}
