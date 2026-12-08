"use client";

import { Stethoscope } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/dates";

export default function VisitCard({ visit }) {
  const { t } = useTranslation();
  return (
    <Card className="space-y-1 p-4 shadow-sm">
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Stethoscope className="size-4 text-primary" />
        {formatDate(visit.date)}
      </p>
      <p className="font-bold">{visit.diagnosis}</p>
      <p className="text-sm text-muted-foreground">
        {t("file.diagnosis")} · {visit.doctor}
      </p>
    </Card>
  );
}
