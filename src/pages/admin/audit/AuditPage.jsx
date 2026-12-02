import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import PageHeader from "@/components/shared/PageHeader";
import AuditTable from "@/features/admin/audit/AuditTable";
import { actions } from "./schema";
import { useAudit } from "./useAudit";

export default function AuditPage() {
  const {
    ALL,
    actionFilter,
    setActionFilter,
    userFilter,
    setUserFilter,
    users,
    rows,
  } = useAudit();

  return (
    <div className="space-y-4">
      <PageHeader
        title="سجل العمليات"
        subtitle={`عدد العمليات: ${rows.length}`}
        action={
          <div className="flex gap-2">
            <Select value={userFilter} onValueChange={setUserFilter}>
              <SelectTrigger className="w-44" dir="rtl" aria-label="المستخدم">
                <SelectValue />
              </SelectTrigger>
              <SelectContent dir="rtl">
                <SelectItem value={ALL}>كل المستخدمين</SelectItem>
                {users.map((user) => (
                  <SelectItem key={user} value={user}>
                    {user}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={actionFilter} onValueChange={setActionFilter}>
              <SelectTrigger className="w-44" dir="rtl" aria-label="العملية">
                <SelectValue />
              </SelectTrigger>
              <SelectContent dir="rtl">
                <SelectItem value={ALL}>كل العمليات</SelectItem>
                {actions.map((a) => (
                  <SelectItem key={a.value} value={a.value}>
                    {a.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
      />

      <AuditTable rows={rows} />
    </div>
  );
}
