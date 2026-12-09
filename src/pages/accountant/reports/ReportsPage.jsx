import { useTranslation } from "react-i18next";
import { Banknote, Hourglass, Pill, Receipt } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PageHeader from "@/components/shared/PageHeader";
import QueryState from "@/components/shared/QueryState";
import StatCard from "@/components/shared/StatCard";
import RevenueChart from "@/components/shared/RevenueChart";
import PaymentModal from "@/features/accountant/payments/PaymentModal";
import ReceiptDialog from "@/features/accountant/payments/ReceiptDialog";
import Cashbox from "@/features/accountant/reports/Cashbox";
import DebtsTable from "@/features/accountant/reports/DebtsTable";
import RevenueTable from "@/features/accountant/reports/RevenueTable";
import { formatIQD } from "@/lib/utils";
import { useReports } from "./useReports";

export default function ReportsPage() {
  const { t, i18n } = useTranslation("accountant");
  const page = useReports();
  const { payment } = page;
  const totals = page.revenue.data;

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("reports.title")}
        subtitle={t("reports.subtitle")}
      />

      <Tabs defaultValue="revenue" dir={i18n.dir()} className="space-y-4">
        <TabsList>
          <TabsTrigger value="revenue">{t("reports.tabs.revenue")}</TabsTrigger>
          <TabsTrigger value="cashbox">{t("reports.tabs.cashbox")}</TabsTrigger>
          <TabsTrigger value="debts">{t("reports.tabs.debts")}</TabsTrigger>
        </TabsList>

        <TabsContent value="revenue">
          <QueryState query={page.revenue}>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                <StatCard icon={Receipt} label={t("reports.stats.expected")} value={formatIQD(totals?.expected ?? 0)} />
                <StatCard icon={Banknote} label={t("reports.stats.collected")} value={formatIQD(totals?.collected ?? 0)} />
                <StatCard icon={Hourglass} label={t("reports.stats.uncollected")} value={formatIQD(totals?.uncollected ?? 0)} />
                <StatCard icon={Pill} label={t("reports.stats.pharmacy")} value={formatIQD(totals?.pharmacy ?? 0)} />
              </div>

              <RevenueChart
                series={page.series}
                expected={totals?.expected ?? 0}
                collected={totals?.collected ?? 0}
                period={page.period}
                periods={page.periods}
                onPeriodChange={page.setPeriod}
              />

              <RevenueTable rows={page.rows} isMonthly={page.isMonthly} />
            </div>
          </QueryState>
        </TabsContent>

        <TabsContent value="cashbox">
          <Cashbox
            query={page.cashbox}
            date={page.date}
            onDateChange={page.setDate}
            onPrint={payment.openReceipt}
          />
        </TabsContent>

        <TabsContent value="debts">
          <QueryState query={page.debts}>
            <DebtsTable data={page.debts.data} onReceive={payment.openReceive} />
          </QueryState>
        </TabsContent>
      </Tabs>

      <PaymentModal
        target={payment.target}
        pending={payment.pending}
        onClose={payment.close}
        onSubmit={payment.save}
      />
      <ReceiptDialog receipt={payment.receipt} onClose={payment.closeReceipt} />
    </div>
  );
}
