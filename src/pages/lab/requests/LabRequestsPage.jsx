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
import QueryState from "@/components/shared/QueryState";
import RequestsTable from "@/features/lab/requests/RequestsTable";
import NewRequestModal from "@/features/lab/requests/NewRequestModal";
import ResultModal from "@/features/lab/requests/ResultModal";
import { statuses } from "./schema";
import { useLabRequests } from "./useLabRequests";

export default function LabRequestsPage() {
  const { t } = useTranslation("lab");
  const page = useLabRequests();

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("requests.title")}
        subtitle={t("requests.subtitle")}
        action={
          <div className="flex flex-wrap gap-2">
            <Button onClick={page.openNew}>
              <Plus className="h-4 w-4 me-2" />
              {t("requests.new")}
            </Button>
            <Input
              className="w-56"
              placeholder={t("requests.search")}
              aria-label={t("requests.searchLabel")}
              value={page.search}
              onChange={(e) => page.setSearch(e.target.value)}
            />
            <Select value={page.statusFilter} onValueChange={page.setStatusFilter}>
              <SelectTrigger className="w-44" aria-label={t("requests.statusLabel")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={page.ALL}>{t("requests.allStatuses")}</SelectItem>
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
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <StatCard icon={ClipboardList} label={t("requests.stats.pending")} value={page.stats?.pending} />
          <StatCard icon={Hourglass} label={t("requests.stats.draft")} value={page.stats?.draft} />
          <StatCard icon={CheckCircle2} label={t("requests.stats.confirmed")} value={page.stats?.confirmed} />
        </div>

        <RequestsTable
          rows={page.rows}
          pager={page.pager}
          onEnter={page.openResult}
          onConfirm={page.confirmResult}
          onCancel={page.askCancel}
        />
      </QueryState>

      <ResultModal
        target={page.resultTarget}
        pending={page.pending}
        onClose={page.closeResult}
        onSubmit={page.saveResult}
      />

      <NewRequestModal
        open={page.newOpen}
        options={page.options}
        pending={page.pending}
        onClose={page.closeNew}
        onSubmit={page.saveNew}
      />

      <ConfirmDialog
        open={!!page.confirmTarget}
        title={t("requests.confirm.title")}
        description={t("requests.confirm.description", {
          test: page.confirmTarget?.test.name ?? "",
          patient: page.confirmTarget?.patient ?? "",
        })}
        confirmLabel={t("requests.confirm.action")}
        variant="default"
        onConfirm={page.markConfirmed}
        onCancel={page.cancelConfirm}
      />

      <ConfirmDialog
        open={!!page.cancelTarget}
        title={t("requests.cancel.title")}
        description={t("requests.cancel.description", {
          test: page.cancelTarget?.test.name ?? "",
          patient: page.cancelTarget?.patient ?? "",
        })}
        confirmLabel={t("requests.cancel.action")}
        onConfirm={page.cancelRequest}
        onCancel={page.closeCancel}
      />
    </div>
  );
}
