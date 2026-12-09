import { useTranslation } from "react-i18next";
import { FlaskConical, LogIn, Undo2, UserX } from "lucide-react";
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
import { formatTime } from "@/lib/utils";
import { statuses } from "@/pages/reception/queue/schema";
import { Card } from "@/components/ui/card";

function Actions({ row, pending, onCheckIn, onNoShow, onUndo }) {
  const { t } = useTranslation("reception");
  if (row.status === "booked") {
    return (
      <div className="flex gap-1">
        <Button size="sm" disabled={pending} onClick={() => onCheckIn(row)}>
          <LogIn className="h-4 w-4 me-1" />
          {t("queue.table.arrive")}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="text-destructive hover:text-destructive"
          onClick={() => onNoShow(row)}
        >
          <UserX className="h-4 w-4 me-1" />
          {t("queue.table.noShow")}
        </Button>
      </div>
    );
  }
  if (row.canUndo) {
    return (
      <Button size="sm" variant="ghost" disabled={pending} onClick={() => onUndo(row)}>
        <Undo2 className="h-4 w-4 me-1" />
        {t("queue.table.undo")}
      </Button>
    );
  }
  return <span className="text-muted-foreground">—</span>;
}

function Payment({ row }) {
  const { t } = useTranslation("reception");
  if (row.status === "noShow") {
    return <span className="text-muted-foreground">—</span>;
  }
  return row.paid ? (
    <Badge className="bg-success/15 text-success">{t("queue.table.paid")}</Badge>
  ) : (
    <Badge className="bg-muted text-muted-foreground">{t("queue.table.unpaid")}</Badge>
  );
}

export default function QueueTable({
  rows,
  pending,
  onCheckIn,
  onNoShow,
  onUndo,
}) {
  const pager = usePagination(rows, 15);
  const { t } = useTranslation("reception");
  return (
    <Card className="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-start w-12">#</TableHead>
            <TableHead className="text-start whitespace-nowrap">{t("queue.table.turn")}</TableHead>
            <TableHead className="text-start">{t("queue.table.patient")}</TableHead>
            <TableHead className="text-start">{t("queue.table.doctor")}</TableHead>
            <TableHead className="text-start">{t("queue.table.appointment")}</TableHead>
            <TableHead className="text-start">{t("queue.table.status")}</TableHead>
            <TableHead className="text-start">{t("queue.table.payment")}</TableHead>
            <TableHead className="text-start">{t("queue.table.action")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <EmptyState
              colSpan={8}
              title={t("queue.table.emptyTitle")}
              description={t("queue.table.emptyDesc")}
            />
          )}
          {pager.items.map((row, index) => {
            const status = statuses[row.status];
            return (
              <TableRow key={row.appointmentId}>
                <TableCell className="text-muted-foreground">{pager.offset + index + 1}</TableCell>
                <TableCell className="whitespace-nowrap">
                  {row.position ? (
                    <>
                      <div className="font-bold text-primary">{row.position}</div>
                      <div className="text-xs text-muted-foreground">
                        {t("queue.table.turnAt", { doctor: row.doctor })}
                      </div>
                    </>
                  ) : (
                    "—"
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{row.patient}</span>
                  </div>
                </TableCell>
                <TableCell className="text-sm">{row.doctor}</TableCell>
                <TableCell className="whitespace-nowrap text-sm">
                  {row.time ? formatTime(row.time) : t("queue.table.noAppointment")}
                </TableCell>
                <TableCell>
                  <div className="flex flex-col items-start gap-1">
                    <Badge className={`whitespace-nowrap ${status.className}`}>
                      {status.label}
                    </Badge>
                    {row.labsPending > 0 && (
                      <Badge className="gap-1 whitespace-nowrap bg-warning/15 text-warning">
                        <FlaskConical className="h-3 w-3" />
                        {t("queue.table.labsPending", { count: row.labsPending })}
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <Payment row={row} />
                </TableCell>
                <TableCell>
                  <Actions
                    row={row}
                    pending={pending}
                    onCheckIn={onCheckIn}
                    onNoShow={onNoShow}
                    onUndo={onUndo}
                  />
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
