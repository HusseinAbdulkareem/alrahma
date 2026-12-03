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
        title="طلبات التحاليل"
        subtitle="استلام الطلبات وإدخال النتائج وتأكيدها"
        action={
          <div className="flex flex-wrap gap-2">
            <Button onClick={openNew}>
              <Plus className="h-4 w-4 ml-2" />
              طلب جديد
            </Button>
            <Input
              className="w-56"
              placeholder="ابحث باسم المريض"
              aria-label="بحث باسم المريض"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-44" dir="rtl" aria-label="الحالة">
                <SelectValue />
              </SelectTrigger>
              <SelectContent dir="rtl">
                <SelectItem value={ALL}>كل الحالات</SelectItem>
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
        <StatCard icon={ClipboardList} label="بانتظار النتيجة" value={stats.pending} />
        <StatCard icon={Hourglass} label="بانتظار التأكيد" value={stats.draft} />
        <StatCard icon={CheckCircle2} label="مؤكدة" value={stats.confirmed} />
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
        title="تأكيد النتيجة"
        description={`بعد التأكيد تظهر نتيجة ${confirmTarget?.test.name ?? ""} للطبيب وللمريض ${confirmTarget?.patient ?? ""}. تريد تكمل؟`}
        confirmLabel="تأكيد"
        variant="default"
        onConfirm={markConfirmed}
        onCancel={cancelConfirm}
      />
    </div>
  );
}
