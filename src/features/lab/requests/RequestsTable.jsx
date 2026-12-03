import { CheckCircle2, ClipboardEdit, Pencil } from "lucide-react";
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
import { statuses } from "@/pages/lab/requests/schema";
import {
  formatResult,
  isAbnormal,
} from "@/pages/lab/requests/useLabRequests";

function Actions({ row, onEnter, onConfirm }) {
  if (row.status === "pending") {
    return (
      <Button size="sm" onClick={() => onEnter(row)}>
        <ClipboardEdit className="h-4 w-4 ml-1" />
        إدخال النتيجة
      </Button>
    );
  }
  return (
    <div className="flex gap-1">
      {row.status === "draft" && (
        <Button size="sm" onClick={() => onConfirm(row)}>
          <CheckCircle2 className="h-4 w-4 ml-1" />
          تأكيد النتيجة
        </Button>
      )}
      <Button size="sm" variant="outline" onClick={() => onEnter(row)}>
        <Pencil className="h-4 w-4 ml-1" />
        تعديل
      </Button>
    </div>
  );
}

export default function RequestsTable({ rows, onEnter, onConfirm }) {
  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-right w-12">#</TableHead>
            <TableHead className="text-right">المريض</TableHead>
            <TableHead className="text-right">التحليل</TableHead>
            <TableHead className="text-right">الطبيب الطالب</TableHead>
            <TableHead className="text-right">وقت الطلب</TableHead>
            <TableHead className="text-right">النتيجة</TableHead>
            <TableHead className="text-right">الحالة</TableHead>
            <TableHead className="text-right">إجراءات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <EmptyState
              colSpan={8}
              title="لا توجد طلبات"
              description="غيّر البحث أو الفلتر لعرض طلبات ثانية."
            />
          )}
          {rows.map((row, index) => {
            const status = statuses[row.status];
            return (
              <TableRow key={row.id}>
                <TableCell className="text-muted-foreground">{index + 1}</TableCell>
                <TableCell>
                  <div className="whitespace-nowrap font-semibold">{row.patient}</div>
                  <div className="text-xs text-muted-foreground">
                    {row.gender} · {row.age} سنة
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-sm">{row.test.name}</div>
                  {row.test.kind === "number" && (
                    <div className="text-xs text-muted-foreground">
                      الطبيعي {row.test.min} - {row.test.max} {row.test.unit}
                    </div>
                  )}
                </TableCell>
                <TableCell className="text-sm">{row.doctor}</TableCell>
                <TableCell className="whitespace-nowrap text-sm">
                  {formatDateTime(row.requestedAt)}
                </TableCell>
                <TableCell>
                  {row.result ? (
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="whitespace-nowrap text-sm font-semibold" dir="ltr">
                        {formatResult(row)}
                      </span>
                      {isAbnormal(row) && (
                        <Badge className="bg-destructive/10 text-destructive">
                          خارج المعدل
                        </Badge>
                      )}
                      {row.history.length > 0 && (
                        <Badge className="bg-muted text-muted-foreground">معدّلة</Badge>
                      )}
                    </div>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </TableCell>
                <TableCell>
                  <Badge className={`whitespace-nowrap ${status.className}`}>
                    {status.label}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Actions row={row} onEnter={onEnter} onConfirm={onConfirm} />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
