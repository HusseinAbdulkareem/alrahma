import { useTranslation } from "react-i18next";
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
import { formatTime } from "@/lib/utils";
import { days } from "@/pages/admin/schedules/schema";
import { Card } from "@/components/ui/card";

const dayLabel = (value) => days.find((d) => d.value === value)?.label;

export default function SchedulesTable({ schedules, onEdit, onDelete }) {
  const { t } = useTranslation("admin");
  return (
    <Card className="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-start w-12">#</TableHead>
            <TableHead className="text-start">{t("schedules.table.day")}</TableHead>
            <TableHead className="text-start">{t("schedules.table.time")}</TableHead>
            <TableHead className="text-start w-24">{t("schedules.table.actions")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {schedules.length === 0 && (
            <EmptyState
              colSpan={4}
              title={t("schedules.table.emptyTitle")}
              description={t("schedules.table.emptyDesc")}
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
                    aria-label={t("schedules.table.edit")}
                    onClick={() => onEdit(schedule)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t("schedules.table.delete")}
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
    </Card>
  );
}
