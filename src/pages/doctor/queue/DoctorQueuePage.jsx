import { useTranslation } from "react-i18next";
import { CheckCircle2, Hourglass, Stethoscope } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import StatCard from "@/components/shared/StatCard";
import DoctorQueueTable from "@/features/doctor/queue/DoctorQueueTable";
import ConsultationModal from "@/features/doctor/queue/ConsultationModal";
import { useDoctorQueue } from "./useDoctorQueue";

export default function DoctorQueuePage() {
  const { t } = useTranslation("doctor");
  const {
    rows,
    counts,
    hasActive,
    startConsult,
    openConsult,
    target,
    closeConsult,
    finishConsult,
    history,
    tests,
  } = useDoctorQueue();

  return (
    <div className="space-y-4">
      <PageHeader title={t("queue.title")} subtitle={t("queue.subtitle")} />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard icon={Hourglass} label={t("queue.stats.waiting")} value={counts.waiting} />
        <StatCard icon={Stethoscope} label={t("queue.stats.inConsult")} value={counts.inConsult} />
        <StatCard icon={CheckCircle2} label={t("queue.stats.done")} value={counts.done} />
      </div>

      <DoctorQueueTable
        rows={rows}
        hasActive={hasActive}
        onStart={startConsult}
        onOpen={openConsult}
      />

      <ConsultationModal
        target={target}
        history={history}
        tests={tests}
        onClose={closeConsult}
        onSubmit={finishConsult}
      />
    </div>
  );
}
