import { useTranslation } from "react-i18next";
import { Ban, CircleCheck, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
import { formatDate, formatIQD } from "@/lib/utils";
import { medicineStatuses } from "@/pages/pharmacy/medicines/schema";

export default function MedicinesTable({ rows, pager, onEdit, onToggle }) {
  const { t } = useTranslation("pharmacy");

  return (
    <Card className="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-start">{t("medicines.table.name")}</TableHead>
            <TableHead className="text-start">{t("medicines.table.price")}</TableHead>
            <TableHead className="text-start">{t("medicines.table.stock")}</TableHead>
            <TableHead className="text-start">{t("medicines.table.expiresAt")}</TableHead>
            <TableHead className="text-start">{t("medicines.table.status")}</TableHead>
            <TableHead className="text-start w-48">{t("medicines.table.actions")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <EmptyState
              colSpan={6}
              title={t("medicines.table.emptyTitle")}
              description={t("medicines.table.emptyDesc")}
            />
          )}
          {rows.map((row) => {
            const status = medicineStatuses[row.status];
            return (
              <TableRow key={row.id} className={row.isActive ? "" : "opacity-60"}>
                <TableCell className="font-semibold">{row.name}</TableCell>
                <TableCell className="whitespace-nowrap text-sm">{formatIQD(row.unitPrice)}</TableCell>
                <TableCell className="text-sm">{row.stock}</TableCell>
                <TableCell className="whitespace-nowrap text-sm">{formatDate(row.expiresAt)}</TableCell>
                <TableCell>
                  <Badge className={`whitespace-nowrap ${status.className}`}>{status.label}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button size="sm" variant="outline" onClick={() => onEdit(row)}>
                      <Pencil className="h-4 w-4 me-1" />
                      {t("medicines.table.edit")}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => onToggle(row)}>
                      {row.isActive ? <Ban className="h-4 w-4 me-1" /> : <CircleCheck className="h-4 w-4 me-1" />}
                      {row.isActive ? t("medicines.table.deactivate") : t("medicines.table.activate")}
                    </Button>
                  </div>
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
