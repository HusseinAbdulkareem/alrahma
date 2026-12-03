import { useTranslation } from "react-i18next";
import { CheckCircle2, ClipboardList, Hourglass, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import RequestsTable from "@/features/lab/requests/RequestsTable";
import NewRequestModal from "@/features/lab/requests/NewRequestModal";
import ResultModal from "@/features/lab/requests/ResultModal";
import { statuses } from "./schema";
import { useLabRequests } from "./useLabRequests";

export default function LabRequestsPage() {
  const { t } = useTranslation("lab");
  const {
    ALL,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    stats,
    rows,
    resultTarget,
    openResult,
    closeResult,
    saveResult,
    newOpen,
    openNew,
    closeNew,
    saveNew,
    patients,
    doctors,
    testOptions,
    confirmTarget,
    confirmResult,
    cancelConfirm,
    markConfirmed,
  } = useLabRequests();

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("requests.title")}
        subtitle={t("requests.subtitle")}
        action={
          <div className="flex flex-wrap gap-2">
            <Button onClick={openNew}>
              <Plus className="h-4 w-4 me-2" />
              {t("requests.new")}
            </Button>
            <Input
              className="w-56"
              placeholder={t("requests.search")}
              aria-label={t("requests.searchLabel")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-44" aria-label={t("requests.statusLabel")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>{t("requests.allStatuses")}</SelectItem>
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

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard icon={ClipboardList} label={t("requests.stats.pending")} value={stats.pending} />
        <StatCard icon={Hourglass} label={t("requests.stats.draft")} value={stats.draft} />
        <StatCard icon={CheckCircle2} label={t("requests.stats.confirmed")} value={stats.confirmed} />
      </div>

      <RequestsTable rows={rows} onEnter={openResult} onConfirm={confirmResult} />

      <ResultModal target={resultTarget} onClose={closeResult} onSubmit={saveResult} />

      <NewRequestModal
        open={newOpen}
        patients={patients}
        doctors={doctors}
        tests={testOptions}
        onClose={closeNew}
        onSubmit={saveNew}
      />

      <ConfirmDialog
        open={!!confirmTarget}
        title={t("requests.confirm.title")}
        description={t("requests.confirm.description", { test: confirmTarget?.test.name ?? "", patient: confirmTarget?.patient ?? "" })}
        confirmLabel={t("requests.confirm.action")}
        variant="default"
        onConfirm={markConfirmed}
        onCancel={cancelConfirm}
      />
    </div>
  );
}
