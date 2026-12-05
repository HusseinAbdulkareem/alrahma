import { useTranslation } from "react-i18next";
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
import TablePagination from "@/components/shared/TablePagination";
import { usePagination } from "@/hooks/usePagination";
import { formatDate, formatIQD, formatTime } from "@/lib/utils";
import { statuses, visitTypes } from "@/pages/reception/appointments/schema";
import { Card } from "@/components/ui/card";

const visitLabel = (value) => visitTypes.find((v) => v.value === value)?.label;

export default function AppointmentsTable({ rows, onReschedule, onCancel }) {
  const pager = usePagination(rows, 10);
  const { t } = useTranslation("reception");
  return (
    <Card className="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-start w-12">#</TableHead>
            <TableHead className="text-start">{t("appointments.table.patient")}</TableHead>
            <TableHead className="text-start">{t("common:phone")}</TableHead>
            <TableHead className="text-start">{t("appointments.table.doctor")}</TableHead>
            <TableHead className="text-start">{t("appointments.table.appointment")}</TableHead>
            <TableHead className="text-start">{t("appointments.table.paid")}</TableHead>
            <TableHead className="text-start">{t("appointments.table.status")}</TableHead>
            <TableHead className="text-start">{t("appointments.table.actions")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <EmptyState
              colSpan={8}
              title={t("appointments.table.emptyTitle")}
              description={t("appointments.table.emptyDesc")}
            />
          )}
          {pager.items.map((row, index) => {
            const status = statuses[row.status];
            const isCancelled = row.status === "cancelled";
            return (
              <TableRow key={row.id}>
                <TableCell className="text-muted-foreground">{pager.offset + index + 1}</TableCell>
                <TableCell>
                  <div className="font-semibold">{row.patient}</div>
                </TableCell>
                <TableCell className="whitespace-nowrap text-sm">
                  <span dir="ltr">{row.phone}</span>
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
                  {row.paid ? formatIQD(row.paid) : t("appointments.table.notPaid")}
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
                        <CalendarClock className="h-4 w-4 me-1" />
                        {row.status === "needsRebook" ? t("appointments.table.rebook") : t("appointments.table.reschedule")}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:text-destructive"
                        onClick={() => onCancel(row)}
                      >
                        <X className="h-4 w-4 me-1" />
                        {t("appointments.table.cancel")}
                      </Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      <TablePagination pager={pager} />
    </Card>
  );
}
