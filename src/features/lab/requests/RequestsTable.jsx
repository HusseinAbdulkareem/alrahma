import { useTranslation } from "react-i18next";
import { CheckCircle2, ClipboardEdit, Pencil } from "lucide-react";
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
import { formatDateTime } from "@/lib/utils";
import { statuses } from "@/pages/lab/requests/schema";
import {
  formatResult,
  isAbnormal,
} from "@/pages/lab/requests/useLabRequests";
import { Card } from "@/components/ui/card";

function Actions({ row, onEnter, onConfirm }) {
  const { t } = useTranslation("lab");
  if (row.status === "pending") {
    return (
      <Button size="sm" onClick={() => onEnter(row)}>
        <ClipboardEdit className="h-4 w-4 me-1" />
        {t("requests.table.enter")}
      </Button>
    );
  }
  return (
    <div className="flex gap-1">
      {row.status === "draft" && (
        <Button size="sm" onClick={() => onConfirm(row)}>
          <CheckCircle2 className="h-4 w-4 me-1" />
          {t("requests.table.confirm")}
        </Button>
      )}
      <Button size="sm" variant="outline" onClick={() => onEnter(row)}>
        <Pencil className="h-4 w-4 me-1" />
        {t("requests.table.edit")}
      </Button>
    </div>
  );
}

export default function RequestsTable({ rows, onEnter, onConfirm }) {
  const pager = usePagination(rows, 10);
  const { t } = useTranslation("lab");
  return (
    <Card className="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-start w-12">#</TableHead>
            <TableHead className="text-start">{t("requests.table.patient")}</TableHead>
            <TableHead className="text-start">{t("requests.table.test")}</TableHead>
            <TableHead className="text-start">{t("requests.table.doctor")}</TableHead>
            <TableHead className="text-start">{t("requests.table.requestedAt")}</TableHead>
            <TableHead className="text-start">{t("requests.table.result")}</TableHead>
            <TableHead className="text-start">{t("requests.table.status")}</TableHead>
            <TableHead className="text-start">{t("requests.table.actions")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <EmptyState
              colSpan={8}
              title={t("requests.table.emptyTitle")}
              description={t("requests.table.emptyDesc")}
            />
          )}
          {pager.items.map((row, index) => {
            const status = statuses[row.status];
            return (
              <TableRow key={row.id}>
                <TableCell className="text-muted-foreground">{pager.offset + index + 1}</TableCell>
                <TableCell>
                  <div className="whitespace-nowrap font-semibold">{row.patient}</div>
                  <div className="text-xs text-muted-foreground">
                    {t(`requests.gender.${row.gender}`)} · {t("requests.table.age", { age: row.age })}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-sm">{row.test.name}</div>
                  {row.test.kind === "number" && (
                    <div className="text-xs text-muted-foreground">
                      {t("requests.table.normal", { min: row.test.min, max: row.test.max, unit: row.test.unit })}
                    </div>
                  )}
                </TableCell>
                <TableCell className="text-sm">{row.doctor}</TableCell>
                <TableCell className="whitespace-nowrap text-sm">
                  {formatDateTime(row.requestedAt)}
                </TableCell>
                <TableCell>
                  {row.result ? (
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="whitespace-nowrap text-sm font-semibold" dir="ltr">
                        {formatResult(row)}
                      </span>
                      {isAbnormal(row) && (
                        <Badge className="bg-destructive/10 text-destructive">
                          {t("requests.table.abnormal")}
                        </Badge>
                      )}
                      {row.history.length > 0 && (
                        <Badge className="bg-muted text-muted-foreground">{t("requests.table.edited")}</Badge>
                      )}
                    </div>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </TableCell>
                <TableCell>
                  <Badge className={`whitespace-nowrap ${status.className}`}>
                    {status.label}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Actions row={row} onEnter={onEnter} onConfirm={onConfirm} />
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
