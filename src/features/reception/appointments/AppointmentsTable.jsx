import { CalendarClock, X } from "lucide-react";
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
import { formatIQD, formatTime } from "@/lib/utils";
import { statuses, visitTypes } from "@/pages/reception/appointments/schema";

const visitLabel = (value) => visitTypes.find((v) => v.value === value)?.label;

const formatDate = (iso) => {
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
};

export default function AppointmentsTable({ rows, onReschedule, onCancel }) {
  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-right w-12">#</TableHead>
            <TableHead className="text-right">المريض</TableHead>
            <TableHead className="text-right">الطبيب</TableHead>
            <TableHead className="text-right">الموعد</TableHead>
            <TableHead className="text-right">المدفوع</TableHead>
            <TableHead className="text-right">الحالة</TableHead>
            <TableHead className="text-right">إجراءات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <EmptyState
              colSpan={7}
              title="لا توجد مواعيد"
              description="غيّر الفلتر لعرض مواعيد ثانية."
            />
          )}
          {rows.map((row, index) => {
            const status = statuses[row.status];
            const isCancelled = row.status === "cancelled";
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
                    {visitLabel(row.visitType)}
                  </div>
                </TableCell>
                <TableCell className="whitespace-nowrap text-sm">
                  <div>{formatDate(row.date)}</div>
                  <div className="text-xs text-muted-foreground">
                    {formatTime(row.time)}
                  </div>
                </TableCell>
                <TableCell className="whitespace-nowrap text-sm">
                  {row.paid ? formatIQD(row.paid) : "لم يدفع"}
                </TableCell>
                <TableCell>
                  <Badge className={`whitespace-nowrap ${status.className}`}>
                    {status.label}
                  </Badge>
                </TableCell>
                <TableCell>
                  {isCancelled ? (
                    <span className="text-muted-foreground">—</span>
                  ) : (
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onReschedule(row)}
                      >
                        <CalendarClock className="h-4 w-4 ml-1" />
                        {row.status === "needsRebook" ? "إعادة حجز" : "تغيير الموعد"}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:text-destructive"
                        onClick={() => onCancel(row)}
                      >
                        <X className="h-4 w-4 ml-1" />
                        إلغاء
                      </Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
