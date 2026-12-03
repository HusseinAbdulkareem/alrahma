import { useTranslation } from "react-i18next";
import { ClipboardList, Play } from "lucide-react";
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
import { formatTime } from "@/lib/utils";
import { statuses } from "@/pages/reception/queue/schema";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Card } from "@/components/ui/card";

function Actions({ row, hasActive, onStart, onOpen }) {
  const { t } = useTranslation("doctor");
  if (row.status === "waiting") {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          {/* الزر المعطّل ما يطلع Tooltip، فنلفّه بـ span */}
          <span className="inline-block" tabIndex={hasActive ? 0 : undefined}>
            <Button size="sm" disabled={hasActive} onClick={() => onStart(row)}>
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
  return <span className="text-muted-foreground">—</span>;
}

export default function DoctorQueueTable({ rows, hasActive, onStart, onOpen }) {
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
              <TableRow key={row.id}>
                <TableCell className="text-muted-foreground">{index + 1}</TableCell>
                <TableCell>
                  <div className="font-semibold">{row.patient}</div>
                  {row.age !== null && (
                    <div className="text-xs text-muted-foreground">
                      {t(`gender.${row.gender}`)} · {t("queue.table.age", { age: row.age })}
                    </div>
                  )}
                </TableCell>
                <TableCell className="whitespace-nowrap text-sm">
                  {row.time ? formatTime(row.time) : t("queue.table.noAppointment")}
                </TableCell>
                <TableCell>
                  <Badge className={`whitespace-nowrap ${status.className}`}>
                    {status.label}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Actions row={row} hasActive={hasActive} onStart={onStart} onOpen={onOpen} />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Card>
  );
}
