import { AlertTriangle, Banknote, LogIn, UserX } from "lucide-react";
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
import { formatTime } from "@/lib/utils";
import { statuses } from "@/pages/reception/queue/schema";

function Actions({ row, onCheckIn, onEmergency, onNoShow }) {
  if (row.status === "booked") {
    return (
      <div className="flex gap-1">
        <Button size="sm" onClick={() => onCheckIn(row)}>
          <LogIn className="h-4 w-4 ml-1" />
          تسجيل وصول
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="text-destructive hover:text-destructive"
          onClick={() => onNoShow(row)}
        >
          <UserX className="h-4 w-4 ml-1" />
          غائب
        </Button>
      </div>
    );
  }
  if (row.status === "waiting" && !row.isEmergency) {
    return (
      <Button
        size="sm"
        variant="outline"
        className="text-destructive hover:text-destructive"
        onClick={() => onEmergency(row)}
      >
        <AlertTriangle className="h-4 w-4 ml-1" />
        حالة طارئة
      </Button>
    );
  }
  return <span className="text-muted-foreground">—</span>;
}

function Payment({ row, onPay }) {
  if (row.paid) {
    return <Badge className="bg-success/15 text-success">مدفوع</Badge>;
  }
  if (row.status === "noShow") {
    return <span className="text-muted-foreground">—</span>;
  }
  return (
    <Button size="sm" variant="outline" onClick={() => onPay(row)}>
      <Banknote className="h-4 w-4 ml-1" />
      استلام الدفع
    </Button>
  );
}

export default function QueueTable({
  rows,
  onCheckIn,
  onEmergency,
  onNoShow,
  onPay,
}) {
  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-right w-12">#</TableHead>
            <TableHead className="text-right w-16">الدور</TableHead>
            <TableHead className="text-right">المريض</TableHead>
            <TableHead className="text-right">الطبيب</TableHead>
            <TableHead className="text-right">الموعد</TableHead>
            <TableHead className="text-right">الحالة</TableHead>
            <TableHead className="text-right">الدفع</TableHead>
            <TableHead className="text-right">إجراء</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <EmptyState
              colSpan={8}
              title="لا يوجد مراجعين"
              description="ما أكو مواعيد أو مراجعين بالطابور."
            />
          )}
          {rows.map((row, index) => {
            const status = statuses[row.status];
            return (
              <TableRow key={row.id}>
                <TableCell className="text-muted-foreground">{index + 1}</TableCell>
                <TableCell className="font-bold text-primary">
                  {row.position ?? "—"}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{row.patient}</span>
                    {row.isEmergency && (
                      <Badge className="bg-destructive text-destructive-foreground">
                        طارئ
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-sm">{row.doctor.name}</TableCell>
                <TableCell className="whitespace-nowrap text-sm">
                  {row.time ? formatTime(row.time) : "بدون موعد"}
                </TableCell>
                <TableCell>
                  <Badge className={`whitespace-nowrap ${status.className}`}>
                    {status.label}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Payment row={row} onPay={onPay} />
                </TableCell>
                <TableCell>
                  <Actions
                    row={row}
                    onCheckIn={onCheckIn}
                    onEmergency={onEmergency}
                    onNoShow={onNoShow}
                  />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
