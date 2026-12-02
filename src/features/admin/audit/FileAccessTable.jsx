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
import { formatDateTime } from "@/lib/utils";
import { accessBasis } from "@/pages/admin/audit/schema";

export default function FileAccessTable({ rows }) {
  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-right w-12">#</TableHead>
            <TableHead className="text-right">المريض</TableHead>
            <TableHead className="text-right">فتحه</TableHead>
            <TableHead className="text-right">الوقت</TableHead>
            <TableHead className="text-right">سبب الصلاحية</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <EmptyState
              colSpan={5}
              title="لا توجد نتائج"
              description="ما أكو أحد فتح ملف بهذا الاسم."
            />
          )}
          {rows.map((row, index) => (
            <TableRow key={row.id}>
              <TableCell className="text-muted-foreground">{index + 1}</TableCell>
              <TableCell className="font-semibold">{row.patient}</TableCell>
              <TableCell>
                <div className="font-semibold">{row.user}</div>
                <div className="text-xs text-muted-foreground">{row.role}</div>
              </TableCell>
              <TableCell className="whitespace-nowrap text-sm">
                {formatDateTime(row.at)}
              </TableCell>
              <TableCell>
                <Badge variant="outline" className="whitespace-nowrap">
                  {accessBasis[row.basis]}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
