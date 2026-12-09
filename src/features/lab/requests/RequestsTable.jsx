import { useTranslation } from "react-i18next";
import { CheckCircle2, ClipboardEdit, FileText, Pencil, X } from "lucide-react";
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
import { openFile } from "@/lib/query";
import { formatResult } from "@/lib/results";
import { formatDateTime } from "@/lib/utils";
import { statuses } from "@/pages/lab/requests/schema";
import { Card } from "@/components/ui/card";

function Actions({ row, onEnter, onConfirm, onCancel }) {
  const { t } = useTranslation("lab");
  if (row.status === "cancelled") return <span className="text-muted-foreground">—</span>;
  if (row.status === "pending") {
    return (
      <div className="flex flex-wrap gap-1">
        <Button
          size="sm"
          disabled={!row.paid}
          title={row.paid ? undefined : t("requests.table.unpaidHint")}
          onClick={() => onEnter(row)}
        >
          <ClipboardEdit className="h-4 w-4 me-1" />
          {t("requests.table.enter")}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="text-destructive hover:text-destructive"
          onClick={() => onCancel(row)}
        >
          <X className="h-4 w-4 me-1" />
          {t("requests.table.cancel")}
        </Button>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap gap-1">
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

export default function RequestsTable({ rows, pager, onEnter, onConfirm, onCancel }) {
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
          {rows.map((row, index) => {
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
                    <div className="whitespace-nowrap text-xs text-muted-foreground">
                      {t("requests.table.normal", { min: row.test.min, max: row.test.max, unit: row.test.unit })}
                    </div>
                  )}
                </TableCell>
                <TableCell className="text-sm">{row.doctor ?? t("requests.external")}</TableCell>
                <TableCell className="whitespace-nowrap text-sm">
                  {formatDateTime(row.requestedAt)}
                </TableCell>
                <TableCell>
                  {row.result ? (
                    <div className="flex flex-wrap items-center gap-1">
                      {row.result.hasFile ? (
                        <Button size="sm" variant="outline" onClick={() => openFile(`lab/requests/${row.id}/file`)}>
                          <FileText className="h-4 w-4 me-1" />
                          <span className="max-w-32 truncate" dir="ltr">{row.result.fileName}</span>
                        </Button>
                      ) : (
                        <span className="whitespace-nowrap text-sm font-semibold" dir="ltr">
                          {formatResult(row.test, row.result)}
                        </span>
                      )}
                      {row.abnormal && (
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
                  <div className="flex flex-col items-start gap-1">
                    <Badge className={`whitespace-nowrap ${status.className}`}>
                      {status.label}
                    </Badge>
                    {row.status === "pending" && !row.paid && (
                      <Badge className="whitespace-nowrap bg-warning/15 text-warning">
                        {t("requests.table.unpaid")}
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <Actions row={row} onEnter={onEnter} onConfirm={onConfirm} onCancel={onCancel} />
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
