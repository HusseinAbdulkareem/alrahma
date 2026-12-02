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
import AuditTable from "@/features/admin/audit/AuditTable";
import FileAccessTable from "@/features/admin/audit/FileAccessTable";
import { actions } from "./schema";
import { useAudit } from "./useAudit";

const tabs = [
  { value: "operations", label: "العمليات" },
  { value: "files", label: "فتح ملفات المرضى" },
];

export default function AuditPage() {
  const {
    tab,
    setTab,
    ALL,
    actionFilter,
    setActionFilter,
    userFilter,
    setUserFilter,
    users,
    rows,
    patientSearch,
    setPatientSearch,
    fileRows,
  } = useAudit();

  const isOperations = tab === "operations";

  return (
    <div className="space-y-4">
      <PageHeader
        title="سجل العمليات"
        subtitle={`عدد السجلات: ${isOperations ? rows.length : fileRows.length}`}
        action={
          isOperations ? (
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
          ) : (
            <Input
              className="w-56"
              placeholder="ابحث باسم المريض"
              aria-label="بحث باسم المريض"
              value={patientSearch}
              onChange={(e) => setPatientSearch(e.target.value)}
            />
          )
        }
      />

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

      {isOperations ? <AuditTable rows={rows} /> : <FileAccessTable rows={fileRows} />}
    </div>
  );
}
