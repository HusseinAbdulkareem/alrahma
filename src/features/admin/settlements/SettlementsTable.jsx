import { CheckCircle2 } from "lucide-react";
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

const formatDate = (iso) => {
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
};

export default function SettlementsTable({ rows, onPay }) {
  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-right w-12">#</TableHead>
            <TableHead className="text-right">الطبيب</TableHead>
            <TableHead className="text-right">الكشوفات</TableHead>
            <TableHead className="text-right">إجمالي الكشفيات</TableHead>
            <TableHead className="text-right">حصة المجمع</TableHead>
            <TableHead className="text-right">مستحق الطبيب</TableHead>
            <TableHead className="text-right">الحالة</TableHead>
            <TableHead className="text-right w-48">إجراء</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <EmptyState
              colSpan={8}
              title="لا توجد بيانات"
              description="ما أكو كشوفات بهذا الشهر."
            />
          )}
          {rows.map((row, index) => (
            <TableRow key={row.id}>
              <TableCell className="text-muted-foreground">{index + 1}</TableCell>
              <TableCell className="font-semibold">{row.doctor}</TableCell>
              <TableCell>{row.visits}</TableCell>
              <TableCell className="whitespace-nowrap text-sm">
                {formatIQD(row.collected)}
              </TableCell>
              <TableCell className="whitespace-nowrap text-sm">
                {formatIQD(row.clinicShare)}
              </TableCell>
              <TableCell className="whitespace-nowrap text-sm font-semibold">
                {formatIQD(row.doctorDue)}
              </TableCell>
              <TableCell>
                {row.isPaid ? (
                  <Badge className="whitespace-nowrap bg-success/15 text-success">
                    تم الصرف
                  </Badge>
                ) : (
                  <Badge className="whitespace-nowrap bg-warning/15 text-warning">
                    بانتظار الصرف
                  </Badge>
                )}
              </TableCell>
              <TableCell>
                {row.isPaid ? (
                  <span className="whitespace-nowrap text-xs text-muted-foreground">
                    صُرف بتاريخ {formatDate(row.paidAt)}
                  </span>
                ) : (
                  <Button size="sm" variant="outline" onClick={() => onPay(row)}>
                    <CheckCircle2 className="h-4 w-4 ml-1" />
                    تسجيل الصرف
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
