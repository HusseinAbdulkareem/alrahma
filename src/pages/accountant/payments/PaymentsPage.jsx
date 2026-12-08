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
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import DatePicker from "@/components/shared/DatePicker";
import PageHeader from "@/components/shared/PageHeader";
import QueryState from "@/components/shared/QueryState";
import StatCard from "@/components/shared/StatCard";
import DiscountModal from "@/features/accountant/payments/DiscountModal";
import InvoicesTable from "@/features/accountant/payments/InvoicesTable";
import PaymentModal from "@/features/accountant/payments/PaymentModal";
import ReceiptDialog from "@/features/accountant/payments/ReceiptDialog";
import RefundsDue from "@/features/accountant/payments/RefundsDue";
import { formatIQD } from "@/lib/utils";
import { invoiceStatuses } from "./schema";
import { usePayments } from "./usePayments";

export default function PaymentsPage() {
  const { t } = useTranslation("accountant");
  const page = usePayments();
  const { payment, removeTarget } = page;

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("payments.title")}
        subtitle={t("payments.subtitle")}
        action={
          <div className="flex flex-wrap gap-2">
            <DatePicker
              className="w-44"
              aria-label={t("payments.date")}
              value={page.date}
              onChange={(value) => value && page.setDate(value)}
            />
            <Input
              className="w-56"
              placeholder={t("payments.search")}
              aria-label={t("payments.searchLabel")}
              value={page.search}
              onChange={(e) => page.setSearch(e.target.value)}
            />
            <Select value={page.statusFilter} onValueChange={page.setStatusFilter}>
              <SelectTrigger className="w-44" aria-label={t("payments.status.label")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={page.ALL}>{t("payments.allStatuses")}</SelectItem>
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

      <QueryState query={page.query}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <StatCard icon={FileText} label={t("payments.stats.total")} value={formatIQD(page.stats?.total ?? 0)} />
            <StatCard icon={Banknote} label={t("payments.stats.paid")} value={formatIQD(page.stats?.paid ?? 0)} />
            <StatCard icon={Hourglass} label={t("payments.stats.remaining")} value={formatIQD(page.stats?.remaining ?? 0)} />
          </div>

          <RefundsDue rows={page.refundsDue} onRefund={payment.openRefund} />

          <InvoicesTable
            rows={page.invoiceRows}
            onReceive={payment.openReceive}
            onRefund={payment.openRefund}
            onDiscount={page.openDiscount}
            onRemoveLine={page.confirmRemove}
            onPrint={payment.openReceipt}
          />
        </div>
      </QueryState>

      <PaymentModal
        target={payment.target}
        pending={payment.pending}
        onClose={payment.close}
        onSubmit={payment.save}
      />

      <DiscountModal
        invoice={page.discountTarget}
        pending={page.pending}
        onClose={page.closeDiscount}
        onSubmit={page.saveDiscount}
      />

      <ConfirmDialog
        open={!!removeTarget}
        title={t("payments.remove.title")}
        description={t("payments.remove.description", {
          test: removeTarget?.line.label ?? "",
          patient: removeTarget?.invoice.patient ?? "",
        })}
        confirmLabel={t("payments.remove.action")}
        onConfirm={page.removeLine}
        onCancel={page.cancelRemove}
      />

      <ReceiptDialog receipt={payment.receipt} onClose={payment.closeReceipt} />
    </div>
  );
}
