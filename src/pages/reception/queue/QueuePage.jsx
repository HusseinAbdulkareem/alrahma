import { useTranslation } from "react-i18next";
import { CheckCircle2, Hourglass, CalendarClock, Stethoscope, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import PageHeader from "@/components/shared/PageHeader";
import StatCard from "@/components/shared/StatCard";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import QueueTable from "@/features/reception/queue/QueueTable";
import WalkInModal from "@/features/reception/queue/WalkInModal";
import { useQueue } from "./useQueue";

export default function QueuePage() {
  const { t } = useTranslation("reception");
  const {
    ALL,
    doctors,
    patients,
    doctorFilter,
    setDoctorFilter,
    rows,
    counts,
    checkIn,
    noShowTarget,
    confirmNoShow,
    cancelNoShow,
    markNoShow,
    walkInOpen,
    openWalkIn,
    closeWalkIn,
    saveWalkIn,
  } = useQueue();

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("queue.title")}
        subtitle={t("queue.subtitle")}
        action={
          <div className="flex flex-wrap gap-2">
            <Select value={doctorFilter} onValueChange={setDoctorFilter}>
              <SelectTrigger className="w-48" aria-label={t("queue.doctor")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>{t("queue.allDoctors")}</SelectItem>
                {doctors.map((d) => (
                  <SelectItem key={d.id} value={String(d.id)}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={openWalkIn}>
              <UserPlus className="h-4 w-4 me-2" />
              {t("queue.walkIn")}
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={CalendarClock} label={t("queue.stats.booked")} value={counts.booked} />
        <StatCard icon={Hourglass} label={t("queue.stats.waiting")} value={counts.waiting} />
        <StatCard icon={Stethoscope} label={t("queue.stats.inConsult")} value={counts.inConsult} />
        <StatCard icon={CheckCircle2} label={t("queue.stats.done")} value={counts.done} />
      </div>

      <QueueTable
        rows={rows}
        onCheckIn={checkIn}
        onNoShow={confirmNoShow}
      />

      <WalkInModal
        open={walkInOpen}
        patients={patients}
        doctors={doctors}
        onClose={closeWalkIn}
        onSubmit={saveWalkIn}
      />

      <ConfirmDialog
        open={!!noShowTarget}
        title={t("queue.noShow.title")}
        description={t("queue.noShow.description", { patient: noShowTarget?.patient ?? "" })}
        confirmLabel={t("queue.noShow.confirm")}
        onConfirm={markNoShow}
        onCancel={cancelNoShow}
      />

    </div>
  );
}
