import { useTranslation } from "react-i18next";
import { ClipboardList, FolderOpen, Play } from "lucide-react";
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
import { formatDate, formatTime } from "@/lib/utils";
import { statuses } from "@/pages/reception/queue/schema";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Card } from "@/components/ui/card";

function Actions({ row, hasActive, pending, onStart, onOpen }) {
  const { t } = useTranslation("doctor");
  if (row.status === "waiting") {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          {/* الزر المعطّل لا يُظهر Tooltip، فيُغلَّف بعنصر span */}
          <span className="inline-block" tabIndex={hasActive ? 0 : undefined}>
            <Button size="sm" disabled={hasActive || pending} onClick={() => onStart(row)}>
              <Play className="h-4 w-4 me-1" />
              {t("queue.table.start")}
            </Button>
          </span>
        </TooltipTrigger>
        {hasActive && <TooltipContent>{t("queue.table.finishFirst")}</TooltipContent>}
      </Tooltip>
    );
  }
  if (row.status === "inConsult") {
    return (
      <Button size="sm" variant="outline" onClick={() => onOpen(row)}>
        <ClipboardList className="h-4 w-4 me-1" />
        {t("queue.table.continue")}
      </Button>
    );
  }
  return null;
}

export default function DoctorQueueTable({ rows, hasActive, pending, onStart, onOpen, onFile }) {
  const { t } = useTranslation("doctor");
  return (
    <Card className="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-start w-12">#</TableHead>
            <TableHead className="text-start">{t("queue.table.patient")}</TableHead>
            <TableHead className="text-start">{t("queue.table.appointment")}</TableHead>
            <TableHead className="text-start">{t("queue.table.status")}</TableHead>
            <TableHead className="text-start">{t("queue.table.action")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <EmptyState
              colSpan={5}
              title={t("queue.table.emptyTitle")}
              description={t("queue.table.emptyDesc")}
            />
          )}
          {rows.map((row, index) => {
            const status = statuses[row.status];
            return (
              <TableRow key={row.appointmentId}>
                <TableCell className="text-muted-foreground">{index + 1}</TableCell>
                <TableCell>
                  <div className="font-semibold">{row.patient}</div>
                  <div className="text-xs text-muted-foreground">
                    {t(`gender.${row.gender}`)} · {t("queue.table.age", { age: row.age })}
                  </div>
                  {row.carriedOver && (
                    <Badge className="bg-warning/15 text-warning">
                      {t("queue.table.carriedOver", { date: formatDate(row.date) })}
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="whitespace-nowrap text-sm">
                  <div>{row.time ? formatTime(row.time) : t("queue.table.noAppointment")}</div>
                  <div className="text-xs text-muted-foreground">
                    {[
                      row.visitType && t(`reception:booking.visitTypes.${row.visitType}`),
                      row.arrivedAt && t("queue.table.arrivedAt", { time: formatTime(row.arrivedAt) }),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={`whitespace-nowrap ${status.className}`}>
                    {status.label}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap items-center gap-2">
                    <Actions row={row} hasActive={hasActive} pending={pending} onStart={onStart} onOpen={onOpen} />
                    <Button size="sm" variant="ghost" onClick={() => onFile(row)}>
                      <FolderOpen className="h-4 w-4 me-1" />
                      {t("patients.table.openFile")}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Card>
  );
}
