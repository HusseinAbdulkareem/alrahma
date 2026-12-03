import { useTranslation } from "react-i18next";
import { Banknote, FileText, Hourglass } from "lucide-react";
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
import InvoicesTable from "@/features/accountant/payments/InvoicesTable";
import PaymentModal from "@/features/accountant/payments/PaymentModal";
import ReceiptDialog from "@/features/accountant/payments/ReceiptDialog";
import { formatIQD } from "@/lib/utils";
import { invoiceStatuses } from "./schema";
import { usePayments } from "./usePayments";

export default function PaymentsPage() {
  const { t } = useTranslation("accountant");
  const {
    ALL,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    stats,
    invoiceRows,
    paymentTarget,
    openReceive,
    openRefund,
    closePayment,
    savePayment,
    receipt,
    openReceipt,
    closeReceipt,
  } = usePayments();

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("payments.title")}
        subtitle={t("payments.subtitle")}
        action={
          <div className="flex flex-wrap gap-2">
            <Input
              className="w-56"
              placeholder={t("payments.search")}
              aria-label={t("payments.searchLabel")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-44" aria-label={t("payments.status.label")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>{t("payments.allStatuses")}</SelectItem>
                {Object.entries(invoiceStatuses).map(([value, s]) => (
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
        <StatCard icon={FileText} label={t("payments.stats.total")} value={formatIQD(stats.total)} />
        <StatCard icon={Banknote} label={t("payments.stats.paid")} value={formatIQD(stats.paid)} />
        <StatCard icon={Hourglass} label={t("payments.stats.remaining")} value={formatIQD(stats.remaining)} />
      </div>

      <InvoicesTable
        rows={invoiceRows}
        onReceive={openReceive}
        onRefund={openRefund}
        onPrint={openReceipt}
      />

      <PaymentModal
        target={paymentTarget}
        onClose={closePayment}
        onSubmit={savePayment}
      />

      <ReceiptDialog receipt={receipt} onClose={closeReceipt} />
    </div>
  );
}
