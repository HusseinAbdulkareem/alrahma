import { Badge } from "@/components/ui/badge";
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

export default function TodayDoctorsTable({ rows, branches }) {
  const branchName = (id) => branches.find((b) => b.id === id)?.name;

  return (
    <div className="rounded-lg border bg-card">
      <div className="border-b px-4 py-3 font-semibold">اليوم حسب الطبيب</div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-right">الطبيب</TableHead>
            <TableHead className="text-right">المرضى</TableHead>
            <TableHead className="text-right">المحجوز</TableHead>
            <TableHead className="text-right">بالانتظار</TableHead>
            <TableHead className="text-right">المدفوع</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <EmptyState
              colSpan={5}
              title="لا توجد بيانات"
              description="ما أكو مرضى اليوم بهذا الفرع."
            />
          )}
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell>
                <div className="font-semibold">{row.doctor}</div>
                <Badge variant="outline" className="mt-1">
                  {branchName(row.branchId)}
                </Badge>
              </TableCell>
              <TableCell>{row.patients}</TableCell>
              <TableCell>{row.booked}</TableCell>
              <TableCell>{row.waiting}</TableCell>
              <TableCell className="text-sm">
                <div className="font-semibold">{formatIQD(row.collected)}</div>
                <div className="text-xs text-muted-foreground">
                  من {formatIQD(row.expected)}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
