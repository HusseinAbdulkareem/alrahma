import { useTranslation } from "react-i18next";
import { Building2, HandCoins, Hourglass, Wallet } from "lucide-react";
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
import SettlementsTable from "@/features/admin/settlements/SettlementsTable";
import { formatIQD } from "@/lib/utils";
import { useSettlements } from "./useSettlements";

export default function SettlementsPage() {
  const { t } = useTranslation("admin");
  const {
    month,
    setMonth,
    months,
    query,
    rows,
    totals,
    canPay,
    pending,
    payTarget,
    confirmPay,
    cancelPay,
    markPaid,
  } = useSettlements();

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("settlements.title")}
        subtitle={t("settlements.subtitle")}
        action={
          <Select value={month} onValueChange={setMonth}>
            <SelectTrigger className="w-48" aria-label={t("settlements.month")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {months.map((m) => (
                <SelectItem key={m.value} value={m.value}>
                  {m.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      <QueryState query={query}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={Wallet}
              label={t("settlements.stats.total")}
              value={formatIQD(totals?.collected ?? 0)}
            />
            <StatCard
              icon={Building2}
              label={t("settlements.stats.clinic")}
              value={formatIQD(totals?.clinicShare ?? 0)}
            />
            <StatCard
              icon={HandCoins}
              label={t("settlements.title")}
              value={formatIQD(totals?.doctorDue ?? 0)}
            />
            <StatCard
              icon={Hourglass}
              label={t("settlements.stats.unpaid")}
              value={formatIQD(totals?.unpaid ?? 0)}
            />
          </div>

          {!canPay && (
            <p className="text-sm text-muted-foreground">{t("settlements.notEnded")}</p>
          )}

          <SettlementsTable rows={rows} canPay={canPay} pending={pending} onPay={confirmPay} />
        </div>
      </QueryState>

      <ConfirmDialog
        open={!!payTarget}
        title={t("settlements.confirm.title")}
        description={t("settlements.confirm.description", { amount: payTarget ? formatIQD(payTarget.doctorDue) : "", doctor: payTarget?.doctor ?? "" })}
        confirmLabel={t("settlements.confirm.action")}
        variant="default"
        onConfirm={markPaid}
        onCancel={cancelPay}
      />
    </div>
  );
}
