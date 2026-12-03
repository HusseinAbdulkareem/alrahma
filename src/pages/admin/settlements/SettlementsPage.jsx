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
import SettlementsTable from "@/features/admin/settlements/SettlementsTable";
import { formatIQD } from "@/lib/utils";
import { useSettlements } from "./useSettlements";

export default function SettlementsPage() {
  const { t } = useTranslation("admin");
  const {
    month,
    setMonth,
    months,
    rows,
    totals,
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

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Wallet}
          label={t("settlements.stats.total")}
          value={formatIQD(totals.collected)}
        />
        <StatCard
          icon={Building2}
          label={t("settlements.stats.clinic")}
          value={formatIQD(totals.clinicShare)}
        />
        <StatCard
          icon={HandCoins}
          label={t("settlements.title")}
          value={formatIQD(totals.doctorDue)}
        />
        <StatCard
          icon={Hourglass}
          label={t("settlements.stats.unpaid")}
          value={formatIQD(totals.unpaid)}
        />
      </div>

      <SettlementsTable rows={rows} onPay={confirmPay} />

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
