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
import QueryState from "@/components/shared/QueryState";
import QueueTable from "@/features/reception/queue/QueueTable";
import WalkInModal from "@/features/reception/queue/WalkInModal";
import { useQueue } from "./useQueue";

export default function QueuePage() {
  const { t } = useTranslation("reception");
  const queue = useQueue();

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("queue.title")}
        subtitle={t("queue.subtitle")}
        action={
          <div className="flex flex-wrap gap-2">
            <Select value={queue.doctorFilter} onValueChange={queue.setDoctorFilter}>
              <SelectTrigger className="w-48" aria-label={t("queue.doctor")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={queue.ALL}>{t("queue.allDoctors")}</SelectItem>
                {queue.doctors.map((d) => (
                  <SelectItem key={d.id} value={String(d.id)}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={queue.openWalkIn}>
              <UserPlus className="h-4 w-4 me-2" />
              {t("queue.walkIn")}
            </Button>
          </div>
        }
      />

      <QueryState query={queue.query}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={CalendarClock} label={t("queue.stats.booked")} value={queue.counts?.booked} />
          <StatCard icon={Hourglass} label={t("queue.stats.waiting")} value={queue.counts?.waiting} />
          <StatCard icon={Stethoscope} label={t("queue.stats.inConsult")} value={queue.counts?.inConsult} />
          <StatCard icon={CheckCircle2} label={t("queue.stats.done")} value={queue.counts?.done} />
        </div>

        <QueueTable
          rows={queue.rows}
          pending={queue.pending}
          onCheckIn={queue.checkIn}
          onNoShow={queue.confirmNoShow}
          onUndo={queue.confirmUndo}
        />
      </QueryState>

      <WalkInModal
        open={queue.walkInOpen}
        doctors={queue.doctors}
        pending={queue.pending}
        onClose={queue.closeWalkIn}
        onSubmit={queue.saveWalkIn}
      />

      <ConfirmDialog
        open={!!queue.noShowTarget}
        title={t("queue.noShow.title")}
        description={t("queue.noShow.description", { patient: queue.noShowTarget?.patient ?? "" })}
        confirmLabel={t("queue.noShow.confirm")}
        onConfirm={queue.markNoShow}
        onCancel={queue.cancelNoShow}
      />

      <ConfirmDialog
        open={!!queue.undoTarget}
        title={t("queue.undo.title")}
        description={t("queue.undo.description", { patient: queue.undoTarget?.patient ?? "" })}
        confirmLabel={t("queue.undo.confirm")}
        onConfirm={queue.undo}
        onCancel={queue.cancelUndo}
      />
    </div>
  );
}
