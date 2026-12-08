import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FileText, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import { openFile, useAction } from "@/lib/query";
import { formatResult, isAbnormal } from "@/lib/results";
import { formatDateTime } from "@/lib/utils";
import { statuses } from "@/pages/lab/requests/schema";

// النتيجة لا تصل إلى هنا إلا بعد اعتماد المختبر
export default function LabItem({ lab, patientId }) {
  const { t } = useTranslation("doctor");
  const [confirming, setConfirming] = useState(false);
  const { run } = useAction();
  const { result } = lab;
  const abnormal = result && isAbnormal(result, result);

  return (
    <li className="space-y-1 px-3 py-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-semibold">{lab.testName}</span>
        <Badge className={statuses[lab.status].className}>{statuses[lab.status].label}</Badge>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span>{formatDateTime(lab.requestedAt)}</span>
        {result && (
          <span className={abnormal ? "font-semibold text-destructive" : "text-foreground"}>
            {t("patients.file.result", { value: formatResult(result, result) })}
            {abnormal &&
              ` · ${t(result.min !== null && Number(result.value) < result.min ? "patients.file.low" : "patients.file.high")}`}
          </span>
        )}
        {result?.kind === "file" && (
          <Button
            size="sm"
            variant="outline"
            className="h-7"
            onClick={() => openFile(`doctor/patients/${patientId}/labs/${lab.id}`)}
          >
            <FileText className="h-3.5 w-3.5 me-1" />
            {t("patients.file.openResult")}
          </Button>
        )}
        {lab.canCancel && (
          <Button
            size="sm"
            variant="ghost"
            className="h-7 text-destructive hover:text-destructive"
            onClick={() => setConfirming(true)}
          >
            <X className="h-3.5 w-3.5 me-1" />
            {t("patients.file.cancelLab")}
          </Button>
        )}
      </div>

      <ConfirmDialog
        open={confirming}
        title={t("patients.file.cancelLab")}
        description={t("patients.file.cancelLabDesc", { test: lab.testName })}
        confirmLabel={t("patients.file.cancelLab")}
        onConfirm={() => {
          run({ url: `doctor/lab-requests/${lab.id}/cancel` });
          setConfirming(false);
        }}
        onCancel={() => setConfirming(false)}
      />
    </li>
  );
}
