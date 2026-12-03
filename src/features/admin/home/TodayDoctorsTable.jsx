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

export default function TodayDoctorsTable({ rows }) {
  const { t } = useTranslation("admin");
  return (
    <Card className="overflow-hidden">
      <div className="border-b px-4 py-3 font-semibold">{t("home.byDoctor.title")}</div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-start w-12">#</TableHead>
            <TableHead className="text-start">{t("home.byDoctor.doctor")}</TableHead>
            <TableHead className="text-start">{t("home.byDoctor.patients")}</TableHead>
            <TableHead className="text-start">{t("home.byDoctor.booked")}</TableHead>
            <TableHead className="text-start">{t("home.byDoctor.waiting")}</TableHead>
            <TableHead className="text-start">{t("home.byDoctor.paid")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <EmptyState
              colSpan={6}
              title={t("home.byDoctor.emptyTitle")}
              description={t("home.byDoctor.emptyDesc")}
            />
          )}
          {rows.map((row, index) => (
            <TableRow key={row.id}>
              <TableCell className="text-muted-foreground">{index + 1}</TableCell>
              <TableCell>
                <div className="font-semibold">{row.doctor}</div>
              </TableCell>
              <TableCell>{row.patients}</TableCell>
              <TableCell>{row.booked}</TableCell>
              <TableCell>{row.waiting}</TableCell>
              <TableCell className="text-sm">
                <div className="font-semibold">{formatIQD(row.collected)}</div>
                <div className="text-xs text-muted-foreground">
                  {t("home.byDoctor.of", { amount: formatIQD(row.expected) })}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
