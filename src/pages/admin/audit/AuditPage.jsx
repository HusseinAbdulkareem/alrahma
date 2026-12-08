import i18n from "@/i18n";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PageHeader from "@/components/shared/PageHeader";
import QueryState from "@/components/shared/QueryState";
import AuditTable from "@/features/admin/audit/AuditTable";
import FileAccessTable from "@/features/admin/audit/FileAccessTable";
import { actions } from "./schema";
import { useAudit } from "./useAudit";

const tabs = [
  { value: "operations", get label() { return i18n.t("admin:audit.tabs.operations"); } },
  { value: "files", get label() { return i18n.t("admin:audit.tabs.files"); } },
];

export default function AuditPage() {
  const { t } = useTranslation("admin");
  const {
    tab,
    setTab,
    query,
    total,
    ALL,
    actionFilter,
    setActionFilter,
    userFilter,
    setUserFilter,
    users,
    rows,
    pager,
    patientSearch,
    setPatientSearch,
    fileRows,
    filePager,
  } = useAudit();

  const isOperations = tab === "operations";

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("audit.title")}
        subtitle={t("audit.count", { count: total })}
        action={
          isOperations ? (
            <div className="flex gap-2">
              <Select value={userFilter} onValueChange={setUserFilter}>
                <SelectTrigger className="w-44" aria-label={t("audit.filters.user")}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>{t("audit.filters.allUsers")}</SelectItem>
                  {users.map((user) => (
                    <SelectItem key={user} value={user}>
                      {user}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger className="w-44" aria-label={t("audit.filters.action")}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>{t("audit.filters.allActions")}</SelectItem>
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
              placeholder={t("audit.filters.search")}
              aria-label={t("audit.filters.searchLabel")}
              value={patientSearch}
              onChange={(e) => setPatientSearch(e.target.value)}
            />
          )
        }
      />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          {tabs.map((t) => (
            <TabsTrigger key={t.value} value={t.value}>
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <QueryState query={query}>
        {isOperations ? (
          <AuditTable rows={rows} pager={pager} />
        ) : (
          <FileAccessTable rows={fileRows} pager={filePager} />
        )}
      </QueryState>
    </div>
  );
}
