"use client";

import { CalendarDays, Clock, CreditCard, Lock, TriangleAlert } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import QueueBanner from "@/components/domain/QueueBanner";
import InitialAvatar from "@/components/shared/InitialAvatar";
import StatusBadge from "@/components/shared/StatusBadge";
import { shortDoctorName } from "@/lib/clinic";
import { formatDate, formatIQD, formatTime, today, weekdayName } from "@/lib/dates";

const QUEUE = ["booked", "waiting", "inConsult", "done"];

// actions: للمواعيد القادمة فقط { onCancel, onReschedule, cancelWindowHours, doctorGone }
export default function AppointmentCard({ appt, relation, actions }) {
  const { t } = useTranslation();
  const { status } = appt;
  const isToday = appt.date === today();
  const pending = status === "pendingPayment";
  const rebook = status === "needsRebook";

  return (
    <Card className="flex flex-col gap-3 p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <InitialAvatar name={shortDoctorName(appt.doctorName)} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{appt.doctorName}</p>
          <p className="text-sm text-muted-foreground">{appt.specialty}</p>
        </div>
        <StatusBadge tone={status}>{t(`status.${status}`)}</StatusBadge>
      </div>

      <div className="space-y-1.5 rounded-lg bg-muted p-3 text-sm">
        <p className="flex items-center gap-2 font-medium">
          <CalendarDays className="size-4 text-primary" />
          {isToday ? `${t("common.today")} · ` : ""}
          {weekdayName(appt.date)} {formatDate(appt.date)}
        </p>
        <p className="flex items-center gap-2 font-medium">
          <Clock className="size-4 text-primary" />
          {formatTime(appt.time)}
          <span className="font-normal text-muted-foreground">· {t(`appointments.visitType.${appt.visitType}`)}</span>
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="text-muted-foreground">
          {appt.patientName}
          {relation && relation !== "self" ? ` · ${t(`relation.${relation}`)}` : ""}
        </span>
        {appt.paid > 0 && status !== "cancelled" ? (
          <span className="text-success">{t("appointments.paid", { amount: formatIQD(appt.paid) })}</span>
        ) : null}
      </div>

      {isToday && QUEUE.includes(status) ? <QueueBanner status={status} queue={appt.queue} /> : null}

      {pending && (
        <p className="rounded-lg bg-warning/10 p-3 text-sm text-warning">
          {t("appointments.payNote", {
            amount: formatIQD(appt.amount),
            time: formatTime(appt.expiresAt.slice(11)),
          })}
        </p>
      )}

      {rebook && (
        <p className="flex items-start gap-2 rounded-lg bg-warning/10 p-3 text-sm text-warning">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" />
          {t(actions?.doctorGone ? "appointments.doctorGone" : "appointments.rebookNote")}
        </p>
      )}

      {actions && pending ? (
        <div className="mt-auto grid grid-cols-2 gap-2">
          <Button asChild>
            <a href={appt.paymentUrl}>
              <CreditCard />
              {t("appointments.pay")}
            </a>
          </Button>
          <Button variant="outline" className="text-destructive hover:text-destructive" onClick={() => actions.onCancel(appt)}>
            {t("appointments.cancel")}
          </Button>
        </div>
      ) : null}

      {actions && (status === "booked" || rebook) ? (
        appt.canModify ? (
          <div className="mt-auto grid auto-cols-fr grid-flow-col gap-2">
            {rebook && actions.doctorGone ? null : (
              <Button variant={rebook ? "default" : "outline"} onClick={() => actions.onReschedule(appt)}>
                {t("appointments.reschedule")}
              </Button>
            )}
            <Button variant="outline" className="text-destructive hover:text-destructive" onClick={() => actions.onCancel(appt)}>
              {t("appointments.cancel")}
            </Button>
          </div>
        ) : (
          <p className="flex items-start gap-2 rounded-lg bg-muted p-3 text-sm text-muted-foreground">
            <Lock className="mt-0.5 size-4 shrink-0" />
            {t("appointments.lockedNote", { hours: t("common.hours", { count: actions.cancelWindowHours }) })}
          </p>
        )
      ) : null}
    </Card>
  );
}
