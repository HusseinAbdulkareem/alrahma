import { useState } from "react";
import i18n from "@/i18n";
import { serverPager, useAction, useApi, useClinicDoctors, usePolicies } from "@/lib/query";
import { formatIQD } from "@/lib/utils";

const ALL = "all";

export function useAppointments() {
  const [filters, setFilters] = useState({ doctor: ALL, date: "", page: 1 });
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [absenceOpen, setAbsenceOpen] = useState(false);
  const [callList, setCallList] = useState(null);
  const doctors = useClinicDoctors();
  const policies = usePolicies();
  const { run, pending } = useAction();

  // دون اختيار تاريخ تُعرض القادمة فقط
  const query = useApi(
    "reception/appointments",
    {
      doctorId: filters.doctor === ALL ? undefined : filters.doctor,
      date: filters.date || undefined,
      upcoming: filters.date ? undefined : 1,
      page: filters.page,
      perPage: 10,
    },
    { list: true, refetchInterval: 30000 },
  );

  const setFilter = (changes) => setFilters((prev) => ({ ...prev, page: 1, ...changes }));

  const cancelMessage = () => {
    if (!cancelTarget) return "";
    const { lateIfCancelled, paid } = cancelTarget;
    if (lateIfCancelled) {
      return i18n.t(
        paid ? "reception:appointments.cancelMsg.lateWithPaid" : "reception:appointments.cancelMsg.late",
        { hours: policies?.cancelWindowHours },
      );
    }
    return paid
      ? i18n.t("reception:appointments.cancelMsg.refund", { amount: formatIQD(paid) })
      : i18n.t("reception:appointments.cancelMsg.nothing");
  };

  return {
    ALL,
    query,
    doctors,
    rows: query.data?.items ?? [],
    pager: serverPager(query.data, (page) => setFilter({ page })),
    total: query.data?.total ?? 0,
    pending,
    doctorFilter: filters.doctor,
    setDoctorFilter: (doctor) => setFilter({ doctor }),
    dateFilter: filters.date,
    setDateFilter: (date) => setFilter({ date }),

    rescheduleTarget,
    openReschedule: setRescheduleTarget,
    closeReschedule: () => setRescheduleTarget(null),
    saveReschedule: (data) =>
      run({
        method: "patch",
        url: `reception/appointments/${rescheduleTarget.id}`,
        body: data,
        done: () => setRescheduleTarget(null),
      }),

    cancelTarget,
    cancelMessage: cancelMessage(),
    confirmCancel: setCancelTarget,
    closeCancel: () => setCancelTarget(null),
    cancelAppointment: () => {
      run({ method: "delete", url: `reception/appointments/${cancelTarget.id}` });
      setCancelTarget(null);
    },

    absenceOpen,
    openAbsence: () => setAbsenceOpen(true),
    closeAbsence: () => setAbsenceOpen(false),
    notifyPatients: (data) =>
      run({
        url: "reception/absences",
        body: { ...data, minutes: data.kind === "delay" ? Number(data.minutes) : undefined },
        done: (result) => {
          setAbsenceOpen(false);
          setCallList(result.affected);
        },
      }),
    callList,
    closeCallList: () => setCallList(null),
  };
}
