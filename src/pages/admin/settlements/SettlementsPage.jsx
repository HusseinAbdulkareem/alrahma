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
        title="مستحقات الأطباء"
        subtitle="حساب شهري: كشفيات الطبيب مطروحًا منها حصة المجمع"
        action={
          <Select value={month} onValueChange={setMonth}>
            <SelectTrigger className="w-48" dir="rtl" aria-label="الشهر">
              <SelectValue />
            </SelectTrigger>
            <SelectContent dir="rtl">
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
          label="إجمالي الكشفيات"
          value={formatIQD(totals.collected)}
        />
        <StatCard
          icon={Building2}
          label="حصة المجمع"
          value={formatIQD(totals.clinicShare)}
        />
        <StatCard
          icon={HandCoins}
          label="مستحقات الأطباء"
          value={formatIQD(totals.doctorDue)}
        />
        <StatCard
          icon={Hourglass}
          label="لم يُصرف بعد"
          value={formatIQD(totals.unpaid)}
        />
      </div>

      <SettlementsTable rows={rows} onPay={confirmPay} />

      <ConfirmDialog
        open={!!payTarget}
        title="تسجيل صرف المستحق"
        description={`تأكيد صرف ${payTarget ? formatIQD(payTarget.doctorDue) : ""} إلى ${payTarget?.doctor ?? ""}؟`}
        confirmLabel="تأكيد الصرف"
        variant="default"
        onConfirm={markPaid}
        onCancel={cancelPay}
      />
    </div>
  );
}
