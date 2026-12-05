import { useMemo, useState } from "react";
import { Alert } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { doctorById } from "@/data";
import { formatDate } from "@/lib/dates";
import { isActive, sortAsc, sortDesc } from "@/lib/appointments";
import { useApp } from "@/lib/store";

export function useAppointments() {
  const { t } = useTranslation();
  const router = useRouter();
  const { appointments, tickets, cancelAppointment, family } = useApp();
  const [tab, setTab] = useState("upcoming");

  const { upcoming, past } = useMemo(() => {
    const ids = family.map((f) => f.patientId);
    const mine = appointments.filter((a) => ids.includes(a.patientId));
    return {
      upcoming: sortAsc(mine.filter((a) => isActive(a, tickets))),
      past: sortDesc(mine.filter((a) => !isActive(a, tickets))),
    };
  }, [appointments, tickets, family]);

  const confirmCancel = (appt) => {
    Alert.alert(
      t("appointments.cancelTitle"),
      t("appointments.cancelMsg", { doctor: doctorById(appt.doctorId).name, date: formatDate(appt.date) }),
      [
        { text: t("appointments.keep"), style: "cancel" },
        { text: t("appointments.cancel"), style: "destructive", onPress: () => cancelAppointment(appt.id) },
      ],
    );
  };

  const reschedule = (appt) =>
    router.push({ pathname: "/booking", params: { reschedule: String(appt.id) } });

  return {
    tab,
    setTab,
    list: tab === "upcoming" ? upcoming : past,
    appointments,
    tickets,
    confirmCancel,
    reschedule,
    newBooking: () => router.push("/booking"),
  };
}
