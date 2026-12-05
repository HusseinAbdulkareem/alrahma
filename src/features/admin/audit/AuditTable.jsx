import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import EmptyState from "@/components/ui-states/EmptyState";
import TablePagination from "@/components/shared/TablePagination";
import { usePagination } from "@/hooks/usePagination";
import { formatDateTime } from "@/lib/utils";
import { actions } from "@/pages/admin/audit/schema";
import { Card } from "@/components/ui/card";

const findAction = (value) => actions.find((a) => a.value === value);

export default function AuditTable({ rows }) {
  const pager = usePagination(rows, 15);
  const { t } = useTranslation("admin");
  return (
    <Card className="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-start w-12">#</TableHead>
            <TableHead className="text-start">{t("audit.table.time")}</TableHead>
            <TableHead className="text-start">{t("audit.table.user")}</TableHead>
            <TableHead className="text-start">{t("audit.table.action")}</TableHead>
            <TableHead className="text-start">{t("audit.table.details")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <EmptyState
              colSpan={5}
              title={t("audit.table.emptyTitle")}
              description={t("audit.table.emptyDesc")}
            />
          )}
          {pager.items.map((row, index) => {
            const action = findAction(row.action);
            return (
              <TableRow key={row.id}>
                <TableCell className="text-muted-foreground">{pager.offset + index + 1}</TableCell>
                <TableCell className="whitespace-nowrap text-sm">
                  {formatDateTime(row.at)}
                </TableCell>
                <TableCell>
                  <div className="font-semibold">{row.user}</div>
                  <div className="text-xs text-muted-foreground">{row.role}</div>
                </TableCell>
                <TableCell>
                  <Badge className={`whitespace-nowrap ${action.className}`}>
                    {action.label}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm">{row.target}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      <TablePagination pager={pager} />
    </Card>
  );
}
