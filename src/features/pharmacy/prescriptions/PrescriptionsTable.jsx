import { useTranslation } from "react-i18next";
import { Eye, Pill } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { statuses } from "@/pages/pharmacy/prescriptions/schema";
import { Card } from "@/components/ui/card";

export default function PrescriptionsTable({ rows, onOpen }) {
  const pager = usePagination(rows, 10);
  const { t } = useTranslation("pharmacy");
  return (
    <Card className="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-start w-12">#</TableHead>
            <TableHead className="text-start">{t("prescriptions.table.number")}</TableHead>
            <TableHead className="text-start">{t("prescriptions.table.patient")}</TableHead>
            <TableHead className="text-start">{t("prescriptions.table.doctor")}</TableHead>
            <TableHead className="text-start">{t("prescriptions.table.date")}</TableHead>
            <TableHead className="text-start">{t("prescriptions.table.medicines")}</TableHead>
            <TableHead className="text-start">{t("prescriptions.table.status")}</TableHead>
            <TableHead className="text-start">{t("prescriptions.table.actions")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <EmptyState
              colSpan={8}
              title={t("prescriptions.table.emptyTitle")}
              description={t("prescriptions.table.emptyDesc")}
            />
          )}
          {pager.items.map((row, index) => {
            const status = statuses[row.status];
            const [first, ...rest] = row.items;
            return (
              <TableRow key={row.id}>
                <TableCell className="text-muted-foreground">{pager.offset + index + 1}</TableCell>
                <TableCell className="whitespace-nowrap font-semibold">{row.id}</TableCell>
                <TableCell>
                  <div className="whitespace-nowrap font-semibold">{row.patient}</div>
                  <div className="text-xs text-muted-foreground">
                    {t(`prescriptions.gender.${row.gender}`)} · {t("prescriptions.table.age", { age: row.age })}
                  </div>
                </TableCell>
                <TableCell className="text-sm">{row.doctor}</TableCell>
                <TableCell className="whitespace-nowrap text-sm">
                  {formatDateTime(row.issuedAt)}
                </TableCell>
                <TableCell>
                  <div className="text-sm">
                    {first.name}
                  </div>
                  {rest.length > 0 && (
                    <div className="text-xs text-muted-foreground">
                      {t("prescriptions.table.more", { count: rest.length })}
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  <Badge className={`whitespace-nowrap ${status.className}`}>
                    {status.label}
                  </Badge>
                </TableCell>
                <TableCell>
                  {row.status === "ready" ? (
                    <Button size="sm" onClick={() => onOpen(row)}>
                      <Pill className="h-4 w-4 me-1" />
                      {t("prescriptions.table.dispense")}
                    </Button>
                  ) : (
                    <Button size="sm" variant="outline" onClick={() => onOpen(row)}>
                      <Eye className="h-4 w-4 me-1" />
                      {t("prescriptions.table.view")}
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      <TablePagination pager={pager} />
    </Card>
  );
}
