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
import { accessBasis } from "@/pages/admin/audit/schema";
import { Card } from "@/components/ui/card";

export default function FileAccessTable({ rows }) {
  const pager = usePagination(rows, 15);
  const { t } = useTranslation("admin");
  return (
    <Card className="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-start w-12">#</TableHead>
            <TableHead className="text-start">{t("audit.files.patient")}</TableHead>
            <TableHead className="text-start">{t("audit.files.openedBy")}</TableHead>
            <TableHead className="text-start">{t("audit.files.time")}</TableHead>
            <TableHead className="text-start">{t("audit.files.basis")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <EmptyState
              colSpan={5}
              title={t("audit.files.emptyTitle")}
              description={t("audit.files.emptyDesc")}
            />
          )}
          {pager.items.map((row, index) => (
            <TableRow key={row.id}>
              <TableCell className="text-muted-foreground">{pager.offset + index + 1}</TableCell>
              <TableCell className="font-semibold">{row.patient}</TableCell>
              <TableCell>
                <div className="font-semibold">{row.user}</div>
                <div className="text-xs text-muted-foreground">{row.role}</div>
              </TableCell>
              <TableCell className="whitespace-nowrap text-sm">
                {formatDateTime(row.at)}
              </TableCell>
              <TableCell>
                <Badge variant="outline" className="whitespace-nowrap">
                  {accessBasis[row.basis]}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <TablePagination pager={pager} />
    </Card>
  );
}
