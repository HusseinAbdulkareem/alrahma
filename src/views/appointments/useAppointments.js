"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { isUpcoming, sortAsc, sortDesc } from "@/lib/appointments";
import { today } from "@/lib/dates";
import { useAction, useApi, useDoctors, useFamily, usePolicies } from "@/lib/query";

export function useAppointments() {
  const router = useRouter();
  const { run } = useAction();
  const [target, setTarget] = useState(null);

  // يوم الموعد يتغيّر الدور فيه باستمرار
  const query = useApi("patient/appointments", undefined, {
    refetchInterval: (q) => (q.state.data?.some((a) => a.date === today() && isUpcoming(a)) ? 30000 : false),
  });
  const family = useFamily().data ?? [];
  const doctors = useDoctors().data;
  const policies = usePolicies();
  const all = query.data ?? [];

  const confirmCancel = () => {
    run({ method: "DELETE", path: `patient/appointments/${target.id}` });
    setTarget(null);
  };

  return {
    query,
    upcoming: sortAsc(all.filter(isUpcoming)),
    past: sortDesc(all.filter((a) => !isUpcoming(a))),
    cancelWindowHours: policies?.cancelWindowHours,
    relationOf: (patientId) => family.find((p) => p.patientId === patientId)?.relation,
    // طبيب أُوقف: لا يمكن تغيير الوقت عنده، بل الإلغاء ثم الحجز مع غيره
    doctorGone: (appt) => !!doctors && !doctors.some((d) => d.id === appt.doctorId),
    target,
    askCancel: setTarget,
    closeCancel: () => setTarget(null),
    confirmCancel,
    reschedule: (appt) => router.push(`/booking?reschedule=${appt.id}`),
  };
}
