import { useTranslation } from "react-i18next";
import { FolderOpen } from "lucide-react";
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
import { formatDate } from "@/lib/utils";
import { Card } from "@/components/ui/card";

export default function DoctorPatientsTable({ rows, onOpen }) {
  const pager = usePagination(rows, 10);
  const { t } = useTranslation("doctor");
  return (
    <Card className="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-start w-12">#</TableHead>
            <TableHead className="text-start">{t("patients.table.patient")}</TableHead>
            <TableHead className="text-start">{t("common:phone")}</TableHead>
            <TableHead className="text-start">{t("patients.table.lastVisit")}</TableHead>
            <TableHead className="text-start">{t("patients.table.visits")}</TableHead>
            <TableHead className="text-start w-40">{t("patients.table.action")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <EmptyState
              colSpan={6}
              title={t("patients.table.emptyTitle")}
              description={t("patients.table.emptyDesc")}
            />
          )}
          {pager.items.map((file, index) => (
            <TableRow key={file.id}>
              <TableCell className="text-muted-foreground">{pager.offset + index + 1}</TableCell>
              <TableCell>
                <div className="font-semibold">{file.name}</div>
                <div className="text-xs text-muted-foreground">
                  {t(`gender.${file.gender}`)} · {t("queue.table.age", { age: file.age })}
                </div>
              </TableCell>
              <TableCell className="whitespace-nowrap text-sm">
                <span dir="ltr">{file.phone}</span>
              </TableCell>
              <TableCell className="text-sm">
                {file.lastVisit ? (
                  formatDate(file.lastVisit)
                ) : (
                  <span className="text-muted-foreground">{t("patients.table.noVisit")}</span>
                )}
              </TableCell>
              <TableCell className="text-sm">{file.visits.length}</TableCell>
              <TableCell>
                <Button size="sm" variant="outline" onClick={() => onOpen(file)}>
                  <FolderOpen className="h-4 w-4 me-1" />
                  {t("patients.table.openFile")}
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <TablePagination pager={pager} />
    </Card>
  );
}
