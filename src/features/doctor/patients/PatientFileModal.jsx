import { useTranslation } from "react-i18next";
import { FlaskConical, History, Pill } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import QueryState from "@/components/shared/QueryState";
import Section from "@/components/shared/Section";
import VisitItem from "@/features/doctor/patients/VisitItem";
import PrescriptionItem from "@/features/doctor/patients/PrescriptionItem";
import LabItem from "@/features/doctor/patients/LabItem";
import NewPrescription from "@/features/doctor/patients/NewPrescription";
import { useApi } from "@/lib/query";

function Empty({ children }) {
  return <p className="text-sm text-muted-foreground">{children}</p>;
}

function FileBody({ patientId }) {
  const { t } = useTranslation("doctor");
  const query = useApi(`doctor/patients/${patientId}`);
  const { visits = [], prescriptions = [], labs = [] } = query.data ?? {};

  return (
    <div className="space-y-4 px-6 py-4">
      <QueryState query={query}>
        <Section icon={History} title={t("patients.file.visits")}>
          {visits.length === 0 ? (
            <Empty>{t("patients.file.noVisits")}</Empty>
          ) : (
            <ul className="divide-y rounded-md border text-sm">
              {visits.map((visit) => (
                <VisitItem key={visit.id} visit={visit} />
              ))}
            </ul>
          )}
        </Section>

        <Section icon={Pill} title={t("patients.file.prescriptions")}>
          <NewPrescription patientId={patientId} />
          {prescriptions.length === 0 ? (
            <Empty>{t("patients.file.noPrescriptions")}</Empty>
          ) : (
            <ul className="space-y-2">
              {prescriptions.map((prescription) => (
                <PrescriptionItem key={prescription.id} prescription={prescription} />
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
                <LabItem key={lab.id} lab={lab} patientId={patientId} />
              ))}
            </ul>
          )}
        </Section>
      </QueryState>
    </div>
  );
}

// patient: ملخص المريض { id, name, gender, age, phone? } أو null
export default function PatientFileModal({ patient, onClose }) {
  const { t } = useTranslation("doctor");
  return (
    <Dialog open={!!patient} onOpenChange={(isOpen) => !isOpen && onClose()}>
      {/* هيكل نافذة الكشف نفسه: الجسم قابل للتمرير والزر ثابت في الأسفل */}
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
          <DialogTitle>{t("patients.file.title", { patient: patient?.name ?? "" })}</DialogTitle>
          <DialogDescription>
            {patient
              ? `${t(`gender.${patient.gender}`)} · ${t("queue.table.age", { age: patient.age })}`
              : ""}
            {patient?.phone && (
              <>
                {" · "}
                <span dir="ltr">{patient.phone}</span>
              </>
            )}
          </DialogDescription>
        </DialogHeader>
        {patient && (
          <ScrollArea className="[&>[data-radix-scroll-area-viewport]]:max-h-[calc(90vh-11rem)]">
            <FileBody key={patient.id} patientId={patient.id} />
          </ScrollArea>
        )}
        <div className="flex justify-end border-t bg-background px-6 py-3">
          <Button type="button" variant="outline" onClick={onClose}>
            {t("patients.file.close")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
