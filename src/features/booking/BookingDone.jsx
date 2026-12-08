"use client";

import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import SummaryRows from "@/features/booking/SummaryRows";
import { formatDate, formatTime, weekdayName } from "@/lib/dates";

export default function BookingDone({ title, appointment }) {
  const { t } = useTranslation();
  return (
    <Card className="mx-auto max-w-md shadow-sm">
      <CardContent className="flex flex-col items-center gap-4 p-6 text-center">
        <span className="flex size-20 items-center justify-center rounded-full bg-success/10 text-success">
          <CheckCircle2 className="size-10" />
        </span>
        <div>
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("booking.doneDesc")}</p>
        </div>
        <div className="w-full rounded-lg bg-muted p-4 text-start">
          <SummaryRows
            rows={[
              [t("booking.patient"), appointment.patientName],
              [t("common.doctor"), appointment.doctorName],
              [t("common.date"), `${weekdayName(appointment.date)} ${formatDate(appointment.date)}`],
              [t("common.time"), formatTime(appointment.time)],
            ]}
          />
        </div>
        <div className="grid w-full gap-2">
          <Button asChild>
            <Link href="/">{t("booking.viewAppointments")}</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
