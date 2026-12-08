import { useTranslation } from "react-i18next";
import { Banknote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
import { formatDate, formatIQD } from "@/lib/utils";

// فواتير أيام سابقة ما زال عليها مبلغ
export default function DebtsTable({ data, onReceive }) {
  const { t } = useTranslation("accountant");
  const rows = data?.items ?? [];
  const pager = usePagination(rows, 10);

  return (
    <div className="space-y-3">
      <div className="text-sm text-muted-foreground">
        {t("reports.debts.total", { amount: formatIQD(data?.total ?? 0) })}
      </div>
      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-start w-12">#</TableHead>
              <TableHead className="text-start">{t("reports.table.day")}</TableHead>
              <TableHead className="text-start">{t("payments.table.patient")}</TableHead>
              <TableHead className="text-start">{t("common:phone")}</TableHead>
              <TableHead className="text-start">{t("receipt.doctor")}</TableHead>
              <TableHead className="text-start">{t("payments.table.total")}</TableHead>
              <TableHead className="text-start">{t("payments.table.paid")}</TableHead>
              <TableHead className="text-start">{t("payments.table.remaining")}</TableHead>
              <TableHead className="text-start">{t("payments.table.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <EmptyState
                colSpan={9}
                title={t("reports.debts.emptyTitle")}
                description={t("reports.debts.emptyDesc")}
              />
            )}
            {pager.items.map((row, index) => (
              <TableRow key={row.invoiceId}>
                <TableCell className="text-muted-foreground">{pager.offset + index + 1}</TableCell>
                <TableCell className="whitespace-nowrap text-sm">{formatDate(row.date)}</TableCell>
                <TableCell className="font-semibold">{row.patient}</TableCell>
                <TableCell className="whitespace-nowrap text-sm">
                  <span dir="ltr">{row.phone}</span>
                </TableCell>
                <TableCell className="text-sm">{row.doctor}</TableCell>
                <TableCell className="whitespace-nowrap text-sm">{formatIQD(row.total)}</TableCell>
                <TableCell className="whitespace-nowrap text-sm">{formatIQD(row.paid)}</TableCell>
                <TableCell className="whitespace-nowrap text-sm font-semibold">
                  {formatIQD(row.remaining)}
                </TableCell>
                <TableCell>
                  <Button size="sm" onClick={() => onReceive({ ...row, id: row.invoiceId })}>
                    <Banknote className="h-4 w-4 me-1" />
                    {t("payments.table.receive")}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <TablePagination pager={pager} />
      </Card>
    </div>
  );
}
