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
import { formatDateTime } from "@/lib/utils";
import { statuses } from "@/pages/pharmacy/prescriptions/schema";

export default function PrescriptionsTable({ rows, onOpen }) {
  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-right w-12">#</TableHead>
            <TableHead className="text-right">رقم الوصفة</TableHead>
            <TableHead className="text-right">المريض</TableHead>
            <TableHead className="text-right">الطبيب</TableHead>
            <TableHead className="text-right">تاريخ الوصفة</TableHead>
            <TableHead className="text-right">الأدوية</TableHead>
            <TableHead className="text-right">الحالة</TableHead>
            <TableHead className="text-right">إجراءات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <EmptyState
              colSpan={8}
              title="لا توجد وصفات"
              description="غيّر البحث أو الفلتر لعرض وصفات ثانية."
            />
          )}
          {rows.map((row, index) => {
            const status = statuses[row.status];
            const [first, ...rest] = row.items;
            return (
              <TableRow key={row.id}>
                <TableCell className="text-muted-foreground">{index + 1}</TableCell>
                <TableCell className="whitespace-nowrap font-semibold">{row.id}</TableCell>
                <TableCell>
                  <div className="whitespace-nowrap font-semibold">{row.patient}</div>
                  <div className="text-xs text-muted-foreground">
                    {row.gender} · {row.age} سنة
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
                      و {rest.length} أدوية ثانية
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
                      <Pill className="h-4 w-4 ml-1" />
                      صرف
                    </Button>
                  ) : (
                    <Button size="sm" variant="outline" onClick={() => onOpen(row)}>
                      <Eye className="h-4 w-4 ml-1" />
                      عرض
                    </Button>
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
