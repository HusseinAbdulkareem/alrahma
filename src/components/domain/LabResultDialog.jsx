"use client";

import { ExternalLink, FileText } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import StatusBadge from "@/components/shared/StatusBadge";
import { formatDate } from "@/lib/dates";
import { openFile } from "@/lib/query";

// result: { value, fileName, kind, unit, min, max } وحدود المعدل الطبيعي اختيارية
function Result({ result, onOpenFile }) {
  const { t } = useTranslation();
  const { value, fileName, kind, unit, min, max } = result;
  const number = kind === "number" && value !== "" && value != null;

  const level = min != null && Number(value) < min ? "low" : max != null && Number(value) > max ? "high" : "normal";
  const range = min != null && max != null ? `${min} – ${max}` : min != null ? `≥ ${min}` : max != null ? `≤ ${max}` : null;

  return (
    <div className="flex flex-col items-center gap-3">
      {number && (
        <>
          <p className="text-sm text-muted-foreground">{t("file.lab.value")}</p>
          <p className="flex items-baseline gap-2" dir="ltr">
            <span className="text-4xl font-bold">{value}</span>
            <span className="text-muted-foreground">{unit}</span>
          </p>
          {range && (
            <>
              <StatusBadge tone={level === "normal" ? "success" : "danger"}>{t(`file.lab.${level}`)}</StatusBadge>
              <p className="text-sm text-muted-foreground">
                {t("file.lab.normalRange")}:{" "}
                <bdi dir="ltr">
                  {range} {unit}
                </bdi>
              </p>
            </>
          )}
        </>
      )}
      {!number && value && <p className="text-center font-medium">{value}</p>}
      {fileName && (
        <>
          <FileText className="size-7 text-primary" />
          <p className="text-sm text-muted-foreground">{t("file.lab.attachment")}</p>
          <Button variant="outline" onClick={onOpenFile}>
            <ExternalLink />
            {t("file.lab.open")}
          </Button>
        </>
      )}
    </div>
  );
}

export default function LabResultDialog({ lab, patient, onClose }) {
  const { t, i18n } = useTranslation();
  if (!lab) return null;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-lg" dir={i18n.dir()}>
        <DialogHeader className="text-start sm:text-start">
          <DialogTitle>{lab.testName}</DialogTitle>
          <DialogDescription>
            {patient.name} · {formatDate(lab.requestedAt)}
          </DialogDescription>
        </DialogHeader>
        <div className="rounded-lg bg-muted p-6">
          <Result result={lab.result} onOpenFile={() => openFile(`patient/file/${patient.patientId}/labs/${lab.id}`)} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
