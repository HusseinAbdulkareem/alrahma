import { useTranslation } from "react-i18next";
import { CalendarX2, Plus } from "lucide-react-native";
import Screen from "@/components/ui/Screen";
import Segmented from "@/components/ui/Segmented";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import AppointmentCard from "@/components/domain/AppointmentCard";
import { useAppointments } from "./useAppointments";

export default function AppointmentsScreen() {
  const { t } = useTranslation();
  const { tab, setTab, list, appointments, tickets, confirmCancel, reschedule, newBooking } = useAppointments();

  return (
    <Screen title={t("appointments.title")}>
      <Button icon={<Plus size={22} color="#FFFFFF" />} title={t("appointments.newBooking")} onPress={newBooking} />
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: "upcoming", label: t("appointments.upcoming") },
          { value: "past", label: t("appointments.past") },
        ]}
      />
      {list.length === 0 ? (
        <EmptyState
          icon={<CalendarX2 size={28} color="#5A6A8C" />}
          title={t(tab === "upcoming" ? "appointments.emptyUpcoming" : "appointments.emptyPast")}
          description={tab === "upcoming" ? t("appointments.emptyUpcomingDesc") : undefined}
        />
      ) : (
        list.map((a) => (
          <AppointmentCard
            key={a.id}
            appt={a}
            appointments={appointments}
            tickets={tickets}
            withActions={tab === "upcoming"}
            onCancel={confirmCancel}
            onReschedule={reschedule}
          />
        ))
      )}
    </Screen>
  );
}
