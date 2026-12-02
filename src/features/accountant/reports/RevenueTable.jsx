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

export default function RevenueTable({ rows, isMonthly }) {
  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-right w-12">#</TableHead>
            <TableHead className="text-right">{isMonthly ? "الشهر" : "اليوم"}</TableHead>
            <TableHead className="text-right">المتوقع</TableHead>
            <TableHead className="text-right">المدفوع فعلًا</TableHead>
            <TableHead className="text-right">غير المحصّل</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <EmptyState
              colSpan={5}
              title="لا توجد بيانات"
              description="ما أكو إيرادات بهذي الفترة."
            />
          )}
          {rows.map((row, index) => (
            <TableRow key={row.label}>
              <TableCell className="text-muted-foreground">{index + 1}</TableCell>
              <TableCell className="whitespace-nowrap font-semibold">{row.label}</TableCell>
              <TableCell className="whitespace-nowrap text-sm">
                {formatIQD(row.expected)}
              </TableCell>
              <TableCell className="whitespace-nowrap text-sm">
                {formatIQD(row.collected)}
              </TableCell>
              <TableCell className="whitespace-nowrap text-sm">
                {formatIQD(row.expected - row.collected)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
