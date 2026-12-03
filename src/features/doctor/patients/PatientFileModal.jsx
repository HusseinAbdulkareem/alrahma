import { useTranslation } from "react-i18next";
import { FlaskConical, History, Pill } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import Section from "@/components/shared/Section";
import { formatDate, formatDateTime } from "@/lib/utils";
import { formatResult, isAbnormal } from "@/pages/lab/requests/useLabRequests";

const labStatusStyle = {
  pending: "bg-muted text-muted-foreground",
  draft: "bg-warning/15 text-warning",
  confirmed: "bg-success/15 text-success",
};

function Empty({ children }) {
  return <p className="text-sm text-muted-foreground">{children}</p>;
}

function FileBody({ file, onClose }) {
  const { t } = useTranslation("doctor");
  const { visits, prescriptions, labs } = file;

  // نفس هيكل نافذة الكشف: الجسم يسكرول والزر ثابت تحت
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: 0, flex: 1 }}>
      <ScrollArea className="[&>[data-radix-scroll-area-viewport]]:max-h-[calc(90vh-11rem)]">
        <div className="space-y-4 px-6 py-4">
        <Section icon={History} title={t("patients.file.visits")}>
          {visits.length === 0 ? (
            <Empty>{t("patients.file.noVisits")}</Empty>
          ) : (
            <ul className="divide-y rounded-md border text-sm">
              {visits.map((visit) => (
                <li key={visit.id} className="px-3 py-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="whitespace-nowrap text-xs text-muted-foreground">
                      {formatDate(visit.date)}
                    </span>
                    <span className="font-semibold">{visit.diagnosis}</span>
                    <span className="text-xs text-muted-foreground">· {visit.doctor}</span>
                  </div>
                  {visit.notes && (
                    <div className="text-xs text-muted-foreground">{visit.notes}</div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section icon={Pill} title={t("patients.file.prescriptions")}>
          {prescriptions.length === 0 ? (
            <Empty>{t("patients.file.noPrescriptions")}</Empty>
          ) : (
            <ul className="space-y-2">
              {prescriptions.map((p) => (
                <li key={p.id} className="rounded-md border text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/40 px-3 py-2">
                    <span className="text-xs text-muted-foreground">
                      {t("patients.file.prescriptionNo", { id: p.id })} · {formatDateTime(p.issuedAt)} · {p.doctor}
                    </span>
                    {p.dispensedAt ? (
                      <Badge className="bg-success/15 text-success">
                        {t("patients.file.dispensed")}
                      </Badge>
                    ) : (
                      <Badge className="bg-muted text-muted-foreground">
                        {t("patients.file.notDispensed")}
                      </Badge>
                    )}
                  </div>
                  <ul className="divide-y">
                    {p.items.map((item) => (
                      <li key={item.id} className="flex flex-wrap justify-between gap-x-3 px-3 py-2">
                        <span className="font-semibold">{item.name}</span>
                        <span className="text-muted-foreground">
                          {item.dose} · {t("patients.file.qty", { qty: item.qty })}
                        </span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section icon={FlaskConical} title={t("patients.file.labs")}>
          {labs.length === 0 ? (
            <Empty>{t("patients.file.noLabs")}</Empty>
          ) : (
            <ul className="divide-y rounded-md border text-sm">
              {labs.map((lab) => (
                <li key={lab.id} className="space-y-1 px-3 py-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold">{lab.test.name}</span>
                    <Badge className={labStatusStyle[lab.status]}>
                      {t(`lab:requests.status.${lab.status}`)}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
                    <span>{formatDateTime(lab.requestedAt)}</span>
                    {lab.status === "confirmed" && lab.result && (
                      <span
                        className={isAbnormal(lab) ? "font-semibold text-destructive" : "text-foreground"}
                      >
                        {t("patients.file.result", { value: formatResult(lab) })}
                        {isAbnormal(lab) && ` · ${t("lab:requests.table.abnormal")}`}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Section>
        </div>
      </ScrollArea>

      <div className="flex justify-end border-t bg-background px-6 py-3">
        <Button type="button" variant="outline" onClick={onClose}>
          {t("patients.file.close")}
        </Button>
      </div>
    </div>
  );
}

export default function PatientFileModal({ file, onClose }) {
  const { t } = useTranslation("doctor");
  return (
    <Dialog open={!!file} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 0,
          padding: 0,
          maxHeight: "90vh",
          maxWidth: "52rem",
          overflow: "hidden",
        }}
      >
        <DialogHeader className="border-b px-6 py-4 text-start sm:text-start">
          <DialogTitle>{t("patients.file.title", { patient: file?.name ?? "" })}</DialogTitle>
          <DialogDescription>
            {file
              ? `${t(`gender.${file.gender}`)} · ${t("queue.table.age", { age: file.age })}`
              : ""}
          </DialogDescription>
        </DialogHeader>
        {file && <FileBody key={file.id} file={file} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}
