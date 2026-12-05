import { useTranslation } from "react-i18next";
import { LogIn, UserX } from "lucide-react";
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

function Actions({ row, onCheckIn, onNoShow }) {
  const { t } = useTranslation("reception");
  if (row.status === "booked") {
    return (
      <div className="flex gap-1">
        <Button size="sm" onClick={() => onCheckIn(row)}>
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
  onCheckIn,
  onNoShow,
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
              <TableRow key={row.id}>
                <TableCell className="text-muted-foreground">{pager.offset + index + 1}</TableCell>
                <TableCell className="whitespace-nowrap">
                  {row.position ? (
                    <>
                      <div className="font-bold text-primary">{row.position}</div>
                      <div className="text-xs text-muted-foreground">
                        {t("queue.table.turnAt", { doctor: row.doctor.name })}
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
                <TableCell className="text-sm">{row.doctor.name}</TableCell>
                <TableCell className="whitespace-nowrap text-sm">
                  {row.time ? formatTime(row.time) : t("queue.table.noAppointment")}
                </TableCell>
                <TableCell>
                  <Badge className={`whitespace-nowrap ${status.className}`}>
                    {status.label}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Payment row={row} />
                </TableCell>
                <TableCell>
                  <Actions
                    row={row}
                    onCheckIn={onCheckIn}
                    onNoShow={onNoShow}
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
