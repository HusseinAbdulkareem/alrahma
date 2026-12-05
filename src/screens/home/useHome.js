import { useMemo } from "react";
import { serviceById, TODAY } from "@/data";
import { useApp } from "@/lib/store";
import { isActive, sortAsc } from "@/lib/appointments";

export function useHome() {
  const { appointments, tickets, labRequests, notifications, family, holder, patientById } = useApp();

  return useMemo(() => {
    const ids = family.map((f) => f.patientId);
    const mine = appointments.filter((a) => ids.includes(a.patientId));
    const active = sortAsc(mine.filter((a) => isActive(a, tickets)));
    const todayList = sortAsc(mine.filter((a) => a.date === TODAY && a.status !== "cancelled"));
    const next = active.find((a) => a.date > TODAY) ?? null;
    // النتائج تظهر للمريض فقط بعد اعتمادها من المختبر
    const results = labRequests
      .filter((l) => ids.includes(l.patientId) && l.status === "confirmed")
      .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt))
      .slice(0, 2)
      .map((l) => ({ ...l, test: serviceById(l.serviceId) }));
    return {
      name: holder.name.split(" ")[0],
      patientById,
      todayList,
      next,
      results,
      appointments,
      tickets,
      unread: notifications.filter((n) => n.unread).length,
    };
  }, [appointments, tickets, labRequests, notifications, family, holder, patientById]);
}
