import { Printer, RotateCcw } from "lucide-react";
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
import { formatDateTime } from "@/lib/utils";
import { entryKinds } from "@/pages/accountant/payments/schema";

function Action({ row, onReverse, onPrint }) {
  if (row.kind === "reversal") {
    return <span className="text-sm text-muted-foreground">تصحيح لعملية سابقة</span>;
  }
  if (row.reversed) {
    return <span className="text-sm text-muted-foreground">معكوسة</span>;
  }
  return (
    <div className="flex gap-1">
      {row.kind === "payment" && (
        <Button size="sm" variant="outline" onClick={() => onPrint(row)}>
          <Printer className="h-4 w-4 ml-1" />
          الوصل
        </Button>
      )}
      <Button size="sm" variant="ghost" onClick={() => onReverse(row)}>
        <RotateCcw className="h-4 w-4 ml-1" />
        عكس العملية
      </Button>
    </div>
  );
}

export default function LedgerTable({ rows, onReverse, onPrint }) {
  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-right w-12">#</TableHead>
            <TableHead className="text-right">الوقت</TableHead>
            <TableHead className="text-right">المريض</TableHead>
            <TableHead className="text-right">العملية</TableHead>
            <TableHead className="text-right">المبلغ</TableHead>
            <TableHead className="text-right">بواسطة</TableHead>
            <TableHead className="text-right">الملاحظة</TableHead>
            <TableHead className="text-right">إجراء</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <EmptyState
              colSpan={8}
              title="لا توجد عمليات"
              description="غيّر البحث لعرض عمليات ثانية."
            />
          )}
          {rows.map((row, index) => {
            const kind = entryKinds[row.kind];
            const isIncome = row.amount > 0;
            return (
              <TableRow key={row.id} className={row.reversed ? "opacity-60" : ""}>
                <TableCell className="text-muted-foreground">{index + 1}</TableCell>
                <TableCell className="whitespace-nowrap text-sm">
                  {formatDateTime(row.at)}
                </TableCell>
                <TableCell className="font-semibold">{row.patient}</TableCell>
                <TableCell>
                  <Badge className={`whitespace-nowrap ${kind.className}`}>
                    {kind.label}
                  </Badge>
                </TableCell>
                <TableCell
                  className={`whitespace-nowrap text-sm font-semibold ${
                    isIncome ? "text-success" : "text-destructive"
                  }`}
                >
                  <span dir="ltr" className="inline-block">
                    {isIncome ? "+" : "−"}
                    {Math.abs(row.amount).toLocaleString("en-US")}
                  </span>{" "}
                  د.ع
                </TableCell>
                <TableCell className="whitespace-nowrap text-sm">{row.by}</TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {row.note || "—"}
                </TableCell>
                <TableCell>
                  <Action row={row} onReverse={onReverse} onPrint={onPrint} />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
