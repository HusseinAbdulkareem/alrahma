"use client";

import Link from "next/link";
import { CalendarX2, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AppointmentCard from "@/components/domain/AppointmentCard";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import EmptyCard from "@/components/shared/EmptyCard";
import PageHeader from "@/components/shared/PageHeader";
import QueryState from "@/components/shared/QueryState";
import { formatDate } from "@/lib/dates";
import { useAppointments } from "./useAppointments";

export default function AppointmentsPage() {
  const { t, i18n } = useTranslation();
  const a = useAppointments();

  const card = (appt, actions) => (
    <AppointmentCard key={appt.id} appt={appt} relation={a.relationOf(appt.patientId)} actions={actions} />
  );
  const actionsFor = (appt) => ({
    onCancel: a.askCancel,
    onReschedule: a.reschedule,
    cancelWindowHours: a.cancelWindowHours,
    doctorGone: a.doctorGone(appt),
  });

  return (
    <>
      <PageHeader
        title={t("appointments.title")}
        action={
          <Button asChild>
            <Link href="/booking">
              <Plus />
              {t("appointments.newBooking")}
            </Link>
          </Button>
        }
      />

      <QueryState queries={a.query}>
        {() => (
          <Tabs defaultValue="upcoming" dir={i18n.dir()}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="upcoming">{t("appointments.upcoming")}</TabsTrigger>
              <TabsTrigger value="past">{t("appointments.past")}</TabsTrigger>
            </TabsList>
            <TabsContent value="upcoming">
              {a.upcoming.length === 0 ? (
                <EmptyCard icon={CalendarX2} title={t("appointments.emptyUpcoming")} description={t("appointments.emptyUpcomingDesc")} />
              ) : (
                <div className="space-y-3">
                  {a.upcoming.map((appt) => card(appt, actionsFor(appt)))}
                </div>
              )}
            </TabsContent>
            <TabsContent value="past">
              {a.past.length === 0 ? (
                <EmptyCard icon={CalendarX2} title={t("appointments.emptyPast")} />
              ) : (
                <div className="space-y-3">
                  {a.past.map((appt) => card(appt))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        )}
      </QueryState>

      <ConfirmDialog
        open={!!a.target}
        title={t("appointments.cancelTitle")}
        description={
          a.target
            ? t("appointments.cancelMsg", { doctor: a.target.doctorName, date: formatDate(a.target.date) })
            : ""
        }
        confirmLabel={t("appointments.cancel")}
        cancelLabel={t("appointments.keep")}
        onConfirm={a.confirmCancel}
        onCancel={a.closeCancel}
      />
    </>
  );
}
