import { useTranslation } from "react-i18next";
import { CalendarX2, Plus } from "lucide-react-native";
import Screen from "@/components/ui/Screen";
import Segmented from "@/components/ui/Segmented";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import QueryState from "@/components/ui/QueryState";
import AppointmentCard from "@/components/domain/AppointmentCard";
import { useAppointments } from "./useAppointments";

export default function AppointmentsScreen() {
  const { t } = useTranslation();
  const a = useAppointments();

  return (
    <Screen title={t("appointments.title")}>
      <Button icon={<Plus size={22} color="#FFFFFF" />} title={t("appointments.newBooking")} onPress={a.newBooking} />
      <Segmented
        value={a.tab}
        onChange={a.setTab}
        options={[
          { value: "upcoming", label: t("appointments.upcoming") },
          { value: "past", label: t("appointments.past") },
        ]}
      />
      <QueryState queries={a.query}>
        {() =>
          a.list.length === 0 ? (
            <EmptyState
              icon={<CalendarX2 size={28} color="#5A6A8C" />}
              title={t(a.tab === "upcoming" ? "appointments.emptyUpcoming" : "appointments.emptyPast")}
              description={a.tab === "upcoming" ? t("appointments.emptyUpcomingDesc") : undefined}
            />
          ) : (
            a.list.map((appt) => (
              <AppointmentCard
                key={appt.id}
                appt={appt}
                relation={a.relationOf(appt.patientId)}
                actions={
                  a.tab === "upcoming"
                    ? {
                        onCancel: a.confirmCancel,
                        onReschedule: a.reschedule,
                        onPay: a.pay,
                        cancelWindowHours: a.cancelWindowHours,
                        doctorGone: a.doctorGone(appt),
                      }
                    : undefined
                }
              />
            ))
          )
        }
      </QueryState>
    </Screen>
  );
}
