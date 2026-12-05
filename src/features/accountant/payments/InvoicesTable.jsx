import { useTranslation } from "react-i18next";
import { Banknote, Printer, Undo2 } from "lucide-react";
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
import { formatIQD } from "@/lib/utils";
import { invoiceStatuses } from "@/pages/accountant/payments/schema";
import { Card } from "@/components/ui/card";

export default function InvoicesTable({ rows, onReceive, onRefund, onPrint }) {
  const pager = usePagination(rows, 10);
  const { t } = useTranslation("accountant");
  return (
    <Card className="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-start w-12">#</TableHead>
            <TableHead className="text-start">{t("payments.table.patient")}</TableHead>
            <TableHead className="text-start">{t("common:phone")}</TableHead>
            <TableHead className="text-start">{t("payments.table.items")}</TableHead>
            <TableHead className="text-start">{t("payments.table.total")}</TableHead>
            <TableHead className="text-start">{t("payments.table.paid")}</TableHead>
            <TableHead className="text-start">{t("payments.table.remaining")}</TableHead>
            <TableHead className="text-start">{t("payments.table.status")}</TableHead>
            <TableHead className="text-start">{t("payments.table.actions")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <EmptyState
              colSpan={9}
              title={t("payments.table.emptyTitle")}
              description={t("payments.table.emptyDesc")}
            />
          )}
          {pager.items.map((row, index) => {
            const status = invoiceStatuses[row.status];
            return (
              <TableRow key={row.id}>
                <TableCell className="text-muted-foreground">{pager.offset + index + 1}</TableCell>
                <TableCell>
                  <div className="font-semibold">{row.patient}</div>
                </TableCell>
                <TableCell className="whitespace-nowrap text-sm">
                  <span dir="ltr">{row.phone}</span>
                </TableCell>
                <TableCell>
                  <div className="text-sm">{row.doctor.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {row.items.map((i) => i.label).join(" + ")}
                  </div>
                </TableCell>
                <TableCell className="whitespace-nowrap text-sm">
                  {formatIQD(row.total)}
                </TableCell>
                <TableCell className="whitespace-nowrap text-sm">
                  {formatIQD(row.paid)}
                </TableCell>
                <TableCell className="whitespace-nowrap text-sm font-semibold">
                  {formatIQD(row.remaining)}
                </TableCell>
                <TableCell>
                  <Badge className={`whitespace-nowrap ${status.className}`}>
                    {status.label}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    {row.remaining > 0 && (
                      <Button size="sm" onClick={() => onReceive(row)}>
                        <Banknote className="h-4 w-4 me-1" />
                        {t("payments.table.receive")}
                      </Button>
                    )}
                    {row.paid > 0 && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:text-destructive"
                        onClick={() => onRefund(row)}
                      >
                        <Undo2 className="h-4 w-4 me-1" />
                        {t("payments.table.refund")}
                      </Button>
                    )}
                    {row.lastReceipt && (
                      <Button
                        size="icon"
                        variant="ghost"
                        title={t("payments.table.printLast")}
                        aria-label={t("payments.table.printLast")}
                        onClick={() => onPrint(row.lastReceipt)}
                      >
                        <Printer className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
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
