import { useTranslation } from "react-i18next";
import { CheckCircle2, Hourglass, Stethoscope } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import StatCard from "@/components/shared/StatCard";
import QueryState from "@/components/shared/QueryState";
import DoctorQueueTable from "@/features/doctor/queue/DoctorQueueTable";
import ConsultationModal from "@/features/doctor/queue/ConsultationModal";
import PatientFileModal from "@/features/doctor/patients/PatientFileModal";
import { useDoctorQueue } from "./useDoctorQueue";

export default function DoctorQueuePage() {
  const { t } = useTranslation("doctor");
  const page = useDoctorQueue();

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("queue.title")}
        subtitle={t("queue.greeting", { name: page.doctor.name, specialty: page.doctor.specialty })}
      />

      <QueryState query={page.query}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <StatCard icon={Hourglass} label={t("queue.stats.waiting")} value={page.counts?.waiting} />
          <StatCard icon={Stethoscope} label={t("queue.stats.inConsult")} value={page.counts?.inConsult} />
          <StatCard icon={CheckCircle2} label={t("queue.stats.done")} value={page.counts?.done} />
        </div>

        <DoctorQueueTable
          rows={page.rows}
          hasActive={page.hasActive}
          pending={page.pending}
          onStart={page.startConsult}
          onOpen={page.openConsult}
          onFile={page.openFile}
        />
      </QueryState>

      <ConsultationModal
        target={page.target}
        history={page.history}
        tests={page.tests}
        draft={page.draft}
        onDraft={page.saveDraft}
        pending={page.pending}
        onClose={page.closeConsult}
        onSubmit={page.finishConsult}
      />

      <PatientFileModal patient={page.filePatient} onClose={page.closeFile} />
    </div>
  );
}
