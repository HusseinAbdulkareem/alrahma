import { useTranslation } from "react-i18next";
import { Banknote, Percent, Printer, Undo2, X } from "lucide-react";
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

export default function InvoicesTable({ rows, onReceive, onRefund, onDiscount, onRemoveLine, onPrint }) {
  const pager = usePagination(rows, 10);
  const { t } = useTranslation("accountant");
  return (
    <Card className="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-start w-12">#</TableHead>
            <TableHead className="text-start">{t("payments.table.patient")}</TableHead>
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
              colSpan={8}
              title={t("payments.table.emptyTitle")}
              description={t("payments.table.emptyDesc")}
            />
          )}
          {pager.items.map((row, index) => {
            const status = invoiceStatuses[row.status];
            return (
              <TableRow key={row.id}>
                <TableCell className="text-muted-foreground">{pager.offset + index + 1}</TableCell>
                <TableCell className="whitespace-nowrap">
                  <div className="font-semibold">{row.patient}</div>
                  <div className="text-xs text-muted-foreground">
                    <span dir="ltr">{row.phone}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="whitespace-nowrap text-sm">{row.doctor}</div>
                  {row.items.map((item) => (
                    <div
                      key={item.id ?? item.type}
                      className="flex items-center gap-1 whitespace-nowrap text-xs text-muted-foreground"
                    >
                      <span>
                        {item.label ?? t("payments.consultation")} · {formatIQD(item.amount)}
                      </span>
                      {item.removable && (
                        <button
                          type="button"
                          className="rounded p-0.5 text-destructive hover:bg-destructive/10"
                          title={t("payments.remove.title")}
                          aria-label={t("payments.remove.label", { test: item.label })}
                          onClick={() => onRemoveLine(row, item)}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </TableCell>
                <TableCell className="whitespace-nowrap text-sm">
                  {formatIQD(row.total)}
                  {row.discount > 0 && (
                    <div className="text-xs text-success" title={row.discountReason}>
                      {t("payments.table.discounted", { amount: formatIQD(row.discount) })}
                    </div>
                  )}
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
                  <div className="flex flex-wrap items-center gap-1">
                    {row.remaining > 0 && (
                      <Button size="sm" onClick={() => onReceive(row)}>
                        <Banknote className="h-4 w-4 me-1" />
                        {t("payments.table.receive")}
                      </Button>
                    )}
                    {(row.remaining > 0 || row.discount > 0) && (
                      <Button
                        size="icon"
                        variant="ghost"
                        title={t("payments.table.discount")}
                        aria-label={t("payments.table.discount")}
                        onClick={() => onDiscount(row)}
                      >
                        <Percent className="h-4 w-4" />
                      </Button>
                    )}
                    {row.refundable > 0 && (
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
                    {row.lastReceiptId && (
                      <Button
                        size="icon"
                        variant="ghost"
                        title={t("payments.table.printLast")}
                        aria-label={t("payments.table.printLast")}
                        onClick={() => onPrint(row.lastReceiptId)}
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
