import { useTranslation } from "react-i18next";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import EmptyState from "@/components/ui-states/EmptyState";
import { formatIQD } from "@/lib/utils";
import { Card } from "@/components/ui/card";

export default function RevenueTable({ rows, isMonthly }) {
  const { t } = useTranslation("accountant");
  return (
    <Card className="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-start w-12">#</TableHead>
            <TableHead className="text-start">{isMonthly ? t("reports.table.month") : t("reports.table.day")}</TableHead>
            <TableHead className="text-start">{t("reports.table.expected")}</TableHead>
            <TableHead className="text-start">{t("reports.table.collected")}</TableHead>
            <TableHead className="text-start">{t("reports.table.uncollected")}</TableHead>
            <TableHead className="text-start">{t("reports.table.pharmacy")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <EmptyState
              colSpan={6}
              title={t("reports.table.emptyTitle")}
              description={t("reports.table.emptyDesc")}
            />
          )}
          {rows.map((row, index) => (
            <TableRow key={row.date}>
              <TableCell className="text-muted-foreground">{index + 1}</TableCell>
              <TableCell className="whitespace-nowrap font-semibold">{row.label}</TableCell>
              <TableCell className="whitespace-nowrap text-sm">
                {formatIQD(row.expected)}
              </TableCell>
              <TableCell className="whitespace-nowrap text-sm">
                {formatIQD(row.collected)}
              </TableCell>
              <TableCell className="whitespace-nowrap text-sm">
                {formatIQD(row.expected - row.collected)}
              </TableCell>
              <TableCell className="whitespace-nowrap text-sm">
                {formatIQD(row.pharmacy ?? 0)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
