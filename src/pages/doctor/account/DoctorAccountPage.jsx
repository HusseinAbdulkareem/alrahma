import { useTranslation } from "react-i18next";
import { CheckCircle2, Clock, HandCoins, Wallet } from "lucide-react";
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
import AccountVisitsTable from "@/features/doctor/account/AccountVisitsTable";
import { formatDate, formatIQD } from "@/lib/utils";
import { useDoctorAccount } from "./useDoctorAccount";

export default function DoctorAccountPage() {
  const { t } = useTranslation("doctor");
  const { query, period, setPeriod, periods, summary, visits, ended, daysLeft, payableFrom } = useDoctorAccount();

  const status = summary?.isPaid
    ? t("account.stats.paidOn", { date: formatDate(summary.paidAt) })
    : ended
      ? t("account.stats.pending")
      : t("account.stats.open", { date: payableFrom ? formatDate(payableFrom) : "", left: t("account.stats.daysLeft", { count: daysLeft }) });

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("account.title")}
        subtitle={t("account.subtitle")}
        action={
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-64" aria-label={t("account.period")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {periods.map((p) => (
                <SelectItem key={p.value} value={p.value}>
                  {p.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      <QueryState query={query}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={Wallet} label={t("account.stats.collected")} value={formatIQD(summary?.collected ?? 0)} />
            <StatCard icon={HandCoins} label={t("account.stats.clinic")} value={formatIQD(summary?.clinicShare ?? 0)} />
            <StatCard icon={HandCoins} label={t("account.stats.due")} value={formatIQD(summary?.doctorDue ?? 0)} />
            <StatCard
              icon={summary?.isPaid ? CheckCircle2 : Clock}
              label={t("account.stats.status")}
              value={status}
            />
          </div>

          <AccountVisitsTable rows={visits} />
        </div>
      </QueryState>
    </div>
  );
}
