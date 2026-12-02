import { Pencil, Trash2 } from "lucide-react";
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
import { days } from "@/pages/admin/schedules/schema";

const dayLabel = (value) => days.find((d) => d.value === value)?.label;

const formatTime = (value) => {
  const [hours, minutes] = value.split(":").map(Number);
  const period = hours < 12 ? "ص" : "م";
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${period}`;
};

export default function SchedulesTable({ schedules, onEdit, onDelete }) {
  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-right w-12">#</TableHead>
            <TableHead className="text-right">اليوم</TableHead>
            <TableHead className="text-right">الوقت</TableHead>
            <TableHead className="text-right w-24">إجراءات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {schedules.length === 0 && (
            <EmptyState
              colSpan={4}
              title="لا يوجد دوام"
              description="أضف أيام ومواعيد دوام هذا الطبيب."
            />
          )}
          {schedules.map((schedule, index) => (
            <TableRow key={schedule.id}>
              <TableCell className="text-muted-foreground">{index + 1}</TableCell>
              <TableCell className="font-semibold">
                {dayLabel(schedule.day)}
              </TableCell>
              <TableCell className="text-sm">
                {formatTime(schedule.from)} - {formatTime(schedule.to)}
              </TableCell>
              <TableCell>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="تعديل"
                    onClick={() => onEdit(schedule)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="حذف"
                    className="text-destructive hover:text-destructive"
                    onClick={() => onDelete(schedule)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
