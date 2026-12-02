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
import { formatIQD } from "@/lib/utils";
import { invoiceStatuses } from "@/pages/accountant/payments/schema";

export default function InvoicesTable({ rows, onReceive, onRefund, onPrint }) {
  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-right w-12">#</TableHead>
            <TableHead className="text-right">المريض</TableHead>
            <TableHead className="text-right">البنود</TableHead>
            <TableHead className="text-right">الإجمالي</TableHead>
            <TableHead className="text-right">المدفوع</TableHead>
            <TableHead className="text-right">المتبقي</TableHead>
            <TableHead className="text-right">الحالة</TableHead>
            <TableHead className="text-right">إجراءات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <EmptyState
              colSpan={8}
              title="لا توجد فواتير"
              description="غيّر البحث أو الفلتر لعرض فواتير ثانية."
            />
          )}
          {rows.map((row, index) => {
            const status = invoiceStatuses[row.status];
            return (
              <TableRow key={row.id}>
                <TableCell className="text-muted-foreground">{index + 1}</TableCell>
                <TableCell>
                  <div className="font-semibold">{row.patient}</div>
                  <div className="text-xs text-muted-foreground" dir="ltr">
                    {row.phone}
                  </div>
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
                        <Banknote className="h-4 w-4 ml-1" />
                        استلام الدفع
                      </Button>
                    )}
                    {row.paid > 0 && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:text-destructive"
                        onClick={() => onRefund(row)}
                      >
                        <Undo2 className="h-4 w-4 ml-1" />
                        استرجاع
                      </Button>
                    )}
                    {row.lastReceipt && (
                      <Button
                        size="icon"
                        variant="ghost"
                        title="طباعة آخر وصل"
                        aria-label="طباعة آخر وصل"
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
    </div>
  );
}
