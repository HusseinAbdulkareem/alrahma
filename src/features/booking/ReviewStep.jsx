"use client";

import { Banknote, CreditCard } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import OptionCard from "@/features/booking/OptionCard";
import SummaryRows from "@/features/booking/SummaryRows";
import { formatDate, formatIQD, formatTime, weekdayName } from "@/lib/dates";

const PAY_MODES = [
  { value: "online", icon: CreditCard, title: "booking.payOnline", desc: "booking.payOnlineDesc" },
  { value: "clinic", icon: Banknote, title: "booking.payClinic", desc: "booking.payClinicDesc" },
];

export default function ReviewStep({
  patient,
  doctor,
  date,
  time,
  visitType,
  payMode,
  onPayMode,
  mustPayOnline,
  policies,
  showPayment, // عند تغيير الموعد يبقى المدفوع كما هو
  showModes,
}) {
  const { t } = useTranslation();
  const modes = mustPayOnline ? PAY_MODES.slice(0, 1) : PAY_MODES;

  return (
    <div className="space-y-4">
      <Card className="shadow-sm">
        <CardHeader className="p-4 pb-3">
          <CardTitle>{t("booking.summary")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 p-4 pt-0">
          <SummaryRows
            rows={[
              [t("booking.patient"), patient.name],
              [t("common.doctor"), doctor.name],
              [t("common.date"), `${weekdayName(date)} ${formatDate(date)}`],
              [t("common.time"), formatTime(time)],
              [t("booking.type"), t(`appointments.visitType.${visitType}`)],
            ]}
          />
          {showPayment && (
            <>
              <Separator />
              <SummaryRows
                rows={[
                  [t("booking.total"), formatIQD(doctor.consultationFee)],
                  ...(showModes ? [[t("booking.deposit"), formatIQD(policies.depositAmount)]] : []),
                ]}
              />
              <p className="text-xs text-muted-foreground">{t("booking.rest")}</p>
            </>
          )}
        </CardContent>
      </Card>

      <div className="space-y-3">
        {showPayment &&
          showModes &&
          modes.map(({ value, icon: Icon, title, desc }) => (
            <OptionCard key={value} selected={payMode === value} onSelect={() => onPayMode(value)}>
              <Icon className="size-6 shrink-0 text-primary" />
              <span>
                <span className="block font-bold">{t(title)}</span>
                <span className="block text-sm text-muted-foreground">{t(desc)}</span>
              </span>
            </OptionCard>
          ))}
        {showPayment && mustPayOnline ? (
          <p className="rounded-lg bg-warning/10 p-3 text-sm text-warning">{t("booking.blocked")}</p>
        ) : null}
        <p className="text-sm text-muted-foreground">{t("booking.policy", { hours: t("common.hours", { count: policies.cancelWindowHours }) })}</p>
      </div>
    </div>
  );
}
