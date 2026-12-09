import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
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
import { formatDate, formatIQD } from "@/lib/utils";

export default function AccountVisitsTable({ rows }) {
  const { t } = useTranslation("doctor");

  return (
    <Card className="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-start">{t("account.table.date")}</TableHead>
            <TableHead className="text-start">{t("account.table.patient")}</TableHead>
            <TableHead className="text-start">{t("account.table.fee")}</TableHead>
            <TableHead className="text-start">{t("account.table.collected")}</TableHead>
            <TableHead className="text-start">{t("account.table.share")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <EmptyState
              colSpan={5}
              title={t("account.table.emptyTitle")}
              description={t("account.table.emptyDesc")}
            />
          )}
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell className="whitespace-nowrap text-sm">{formatDate(row.date)}</TableCell>
              <TableCell className="font-medium">{row.patient}</TableCell>
              <TableCell className="whitespace-nowrap text-sm">{formatIQD(row.fee)}</TableCell>
              <TableCell className="whitespace-nowrap text-sm">
                {formatIQD(row.collected)}
                {row.unpaid && (
                  <Badge className="ms-2 whitespace-nowrap bg-warning/15 text-warning">
                    {t("account.table.unpaid")}
                  </Badge>
                )}
              </TableCell>
              <TableCell className="whitespace-nowrap text-sm font-semibold">
                {formatIQD(row.doctorShare)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
