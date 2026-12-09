"use client";

import { Pill } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card } from "@/components/ui/card";
import StatusBadge from "@/components/shared/StatusBadge";
import { formatDate, today } from "@/lib/dates";

export default function PrescriptionCard({ rx }) {
  const { t } = useTranslation();
  const dispensed = !!rx.dispensedAt;
  const expired = !dispensed && rx.validUntil < today();
  const badge = dispensed
    ? t("file.rx.dispensed", { date: formatDate(rx.dispensedAt) })
    : expired
      ? t("file.rx.expired")
      : rx.partial
        ? t("file.rx.partial", { date: formatDate(rx.validUntil) })
        : t("file.rx.valid", { date: formatDate(rx.validUntil) });
  return (
    <Card className="space-y-3 p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-bold">{rx.doctor}</p>
          <p className="text-sm text-muted-foreground">{t("file.rx.issued", { date: formatDate(rx.issuedAt) })}</p>
        </div>
        <StatusBadge tone={dispensed ? "done" : expired ? "danger" : rx.partial ? "waiting" : "success"}>{badge}</StatusBadge>
      </div>
      <ul className="space-y-2">
        {rx.items.map((item, index) => (
          <li key={index} className="flex items-start gap-3 rounded-lg bg-muted p-3">
            <Pill className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <p className="font-bold">
                <bdi>{item.name}</bdi>
              </p>
              <p className="text-sm text-muted-foreground">
                {t("file.rx.dose")}: {item.dose} · {t("file.rx.qty")}: {item.qty}
                {(rx.partial || dispensed) && ` · ${t("file.rx.given")}: ${item.dispensedQty}`}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">{t("file.rx.hint")}</p>
    </Card>
  );
}
