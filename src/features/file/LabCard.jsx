"use client";

import { ChevronRight, FlaskConical } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card } from "@/components/ui/card";
import StatusBadge from "@/components/shared/StatusBadge";
import { formatDate } from "@/lib/dates";
import { cn } from "@/lib/utils";

export default function LabCard({ lab, onOpen }) {
  const { t } = useTranslation();
  const ready = lab.status === "confirmed";
  return (
    <Card className="shadow-sm">
      <button
        type="button"
        disabled={!ready}
        onClick={() => onOpen(lab)}
        className="flex w-full items-center gap-3 rounded-xl p-4 text-start enabled:hover:bg-accent"
      >
        <span className={cn("flex size-10 items-center justify-center rounded-lg", ready ? "bg-success/10 text-success" : "bg-muted text-muted-foreground")}>
          <FlaskConical className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block break-words font-bold">{lab.testName}</span>
          <span className="block text-sm text-muted-foreground">{t("file.lab.requestedAt", { date: formatDate(lab.requestedAt) })}</span>
        </span>
        <StatusBadge tone={ready ? "success" : "waiting"}>{t(ready ? "file.lab.ready" : "file.lab.pending")}</StatusBadge>
        {ready ? <ChevronRight className="size-4 text-muted-foreground rtl:rotate-180" /> : null}
      </button>
    </Card>
  );
}
