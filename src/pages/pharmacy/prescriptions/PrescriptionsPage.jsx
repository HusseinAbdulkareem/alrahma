import { useTranslation } from "react-i18next";
import { CheckCircle2, Clock, Pill, PillBottle } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import PageHeader from "@/components/shared/PageHeader";
import StatCard from "@/components/shared/StatCard";
import QueryState from "@/components/shared/QueryState";
import DispenseModal from "@/features/pharmacy/prescriptions/DispenseModal";
import PrescriptionsTable from "@/features/pharmacy/prescriptions/PrescriptionsTable";
import { statuses } from "./schema";
import { usePrescriptions } from "./usePrescriptions";

export default function PrescriptionsPage() {
  const { t } = useTranslation("pharmacy");
  const page = usePrescriptions();

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("prescriptions.title")}
        subtitle={t("prescriptions.subtitle")}
        action={
          <div className="flex flex-wrap gap-2">
            <Input
              className="w-56"
              placeholder={t("prescriptions.search")}
              aria-label={t("prescriptions.searchLabel")}
              value={page.search}
              onChange={(e) => page.setSearch(e.target.value)}
            />
            <Select value={page.statusFilter} onValueChange={page.setStatusFilter}>
              <SelectTrigger className="w-44" aria-label={t("prescriptions.statusLabel")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={page.ALL}>{t("prescriptions.allStatuses")}</SelectItem>
                {Object.entries(statuses).map(([value, s]) => (
                  <SelectItem key={value} value={value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
      />

      <QueryState query={page.query}>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard icon={Pill} label={t("prescriptions.stats.ready")} value={page.stats?.ready} />
        <StatCard icon={PillBottle} label={t("prescriptions.stats.partial")} value={page.stats?.partial} />
        <StatCard icon={CheckCircle2} label={t("prescriptions.stats.dispensed")} value={page.stats?.dispensed} />
        <StatCard icon={Clock} label={t("prescriptions.stats.expired")} value={page.stats?.expired} />
      </div>

      <PrescriptionsTable rows={page.rows} pager={page.pager} onOpen={page.openPrescription} />
      </QueryState>

      <DispenseModal
        target={page.target}
        pending={page.pending}
        onClose={page.closePrescription}
        onSubmit={page.dispense}
        onRevert={page.revert}
      />
    </div>
  );
}
