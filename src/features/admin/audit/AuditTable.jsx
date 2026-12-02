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
import { actions } from "@/pages/admin/audit/schema";

const findAction = (value) => actions.find((a) => a.value === value);

// "2026-12-02T09:05" -> "02/12/2026 - 9:05 ص"
const formatDateTime = (iso) => {
  const [date, time] = iso.split("T");
  const [year, month, day] = date.split("-");
  const [hours, minutes] = time.split(":").map(Number);
  const period = hours < 12 ? "ص" : "م";
  return `${day}/${month}/${year} - ${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${period}`;
};

export default function AuditTable({ rows }) {
  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-right w-12">#</TableHead>
            <TableHead className="text-right">الوقت</TableHead>
            <TableHead className="text-right">المستخدم</TableHead>
            <TableHead className="text-right">العملية</TableHead>
            <TableHead className="text-right">التفاصيل</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <EmptyState
              colSpan={5}
              title="لا توجد عمليات"
              description="غيّر الفلتر لعرض عمليات ثانية."
            />
          )}
          {rows.map((row, index) => {
            const action = findAction(row.action);
            return (
              <TableRow key={row.id}>
                <TableCell className="text-muted-foreground">{index + 1}</TableCell>
                <TableCell className="whitespace-nowrap text-sm">
                  {formatDateTime(row.at)}
                </TableCell>
                <TableCell>
                  <div className="font-semibold">{row.user}</div>
                  <div className="text-xs text-muted-foreground">{row.role}</div>
                </TableCell>
                <TableCell>
                  <Badge className={`whitespace-nowrap ${action.className}`}>
                    {action.label}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm">{row.target}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
