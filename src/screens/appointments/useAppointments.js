import { useState } from "react";
import { Alert } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { isUpcoming, sortAsc, sortDesc } from "@/lib/appointments";
import { formatDate, today } from "@/lib/dates";
import { pay } from "@/lib/payment";
import { useAction, useApi, useDoctors, useFamily, usePolicies } from "@/lib/query";

export function useAppointments() {
  const { t } = useTranslation();
  const router = useRouter();
  const { run } = useAction();
  const [tab, setTab] = useState("upcoming");

  const query = useApi("patient/appointments", undefined, {
    refetchInterval: (q) => (q.state.data?.some((a) => a.date === today() && isUpcoming(a)) ? 30000 : false),
  });
  const family = useFamily().data ?? [];
  const doctors = useDoctors().data;
  const policies = usePolicies();
  const all = query.data ?? [];

  const confirmCancel = (appt) =>
    Alert.alert(
      t("appointments.cancelTitle"),
      t("appointments.cancelMsg", { doctor: appt.doctorName, date: formatDate(appt.date) }),
      [
        { text: t("appointments.keep"), style: "cancel" },
        {
          text: t("appointments.cancel"),
          style: "destructive",
          onPress: () => run({ method: "DELETE", path: `patient/appointments/${appt.id}` }),
        },
      ],
    );

  return {
    query,
    tab,
    setTab,
    list: tab === "upcoming" ? sortAsc(all.filter(isUpcoming)) : sortDesc(all.filter((a) => !isUpcoming(a))),
    cancelWindowHours: policies?.cancelWindowHours,
    relationOf: (patientId) => family.find((p) => p.patientId === patientId)?.relation,
    doctorGone: (appt) => !!doctors && !doctors.some((d) => d.id === appt.doctorId),
    confirmCancel,
    pay: (appt) => pay(appt.paymentUrl),
    reschedule: (appt) => router.push({ pathname: "/booking", params: { reschedule: String(appt.id) } }),
    newBooking: () => router.push("/booking"),
  };
}
