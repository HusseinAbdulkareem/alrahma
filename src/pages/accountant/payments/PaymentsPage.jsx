import { Banknote, FileText, Hourglass } from "lucide-react";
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
import InvoicesTable from "@/features/accountant/payments/InvoicesTable";
import LedgerTable from "@/features/accountant/payments/LedgerTable";
import PaymentModal from "@/features/accountant/payments/PaymentModal";
import ReceiptDialog from "@/features/accountant/payments/ReceiptDialog";
import ReverseModal from "@/features/accountant/payments/ReverseModal";
import { formatIQD } from "@/lib/utils";
import { invoiceStatuses } from "./schema";
import { usePayments } from "./usePayments";

const tabs = [
  { value: "invoices", label: "الفواتير" },
  { value: "ledger", label: "السجل المالي" },
];

export default function PaymentsPage() {
  const {
    ALL,
    tab,
    setTab,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    stats,
    invoiceRows,
    ledgerRows,
    paymentTarget,
    openReceive,
    openRefund,
    closePayment,
    savePayment,
    reverseTarget,
    reverseInfo,
    openReverse,
    closeReverse,
    saveReverse,
    receipt,
    openReceipt,
    closeReceipt,
  } = usePayments();

  const isInvoices = tab === "invoices";

  return (
    <div className="space-y-4">
      <PageHeader
        title="المدفوعات"
        subtitle="استلام الكشفيات والاسترجاع وسجل كل عملية مالية"
        action={
          <div className="flex gap-2">
            <Input
              className="w-56"
              placeholder="ابحث باسم المريض"
              aria-label="بحث باسم المريض"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {isInvoices && (
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-44" dir="rtl" aria-label="الحالة">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent dir="rtl">
                  <SelectItem value={ALL}>كل الحالات</SelectItem>
                  {Object.entries(invoiceStatuses).map(([value, s]) => (
                    <SelectItem key={value} value={value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard icon={FileText} label="إجمالي الفواتير" value={formatIQD(stats.total)} />
        <StatCard icon={Banknote} label="المدفوع فعلًا" value={formatIQD(stats.paid)} />
        <StatCard icon={Hourglass} label="المتبقي" value={formatIQD(stats.remaining)} />
      </div>

      <div className="flex gap-1">
        {tabs.map((t) => (
          <Button
            key={t.value}
            size="sm"
            variant={t.value === tab ? "secondary" : "ghost"}
            onClick={() => setTab(t.value)}
          >
            {t.label}
          </Button>
        ))}
      </div>

      {isInvoices ? (
        <InvoicesTable
          rows={invoiceRows}
          onReceive={openReceive}
          onRefund={openRefund}
          onPrint={openReceipt}
        />
      ) : (
        <LedgerTable
          rows={ledgerRows}
          onReverse={openReverse}
          onPrint={openReceipt}
        />
      )}

      <PaymentModal
        target={paymentTarget}
        onClose={closePayment}
        onSubmit={savePayment}
      />

      <ReverseModal
        target={reverseTarget}
        info={reverseInfo}
        onClose={closeReverse}
        onSubmit={saveReverse}
      />

      <ReceiptDialog receipt={receipt} onClose={closeReceipt} />
    </div>
  );
}
