import { useTranslation } from "react-i18next";
import { CheckCircle2 } from "lucide-react";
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
import { formatDate, formatIQD } from "@/lib/utils";
import { Card } from "@/components/ui/card";

export default function SettlementsTable({ rows, canPay, daysLeft = 0, pending, onPay }) {
  const { t } = useTranslation("admin");
  return (
    <Card className="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-start w-12">#</TableHead>
            <TableHead className="text-start">{t("settlements.table.doctor")}</TableHead>
            <TableHead className="text-start">{t("settlements.table.visits")}</TableHead>
            <TableHead className="text-start">{t("settlements.table.total")}</TableHead>
            <TableHead className="text-start">{t("settlements.table.clinic")}</TableHead>
            <TableHead className="text-start">{t("settlements.table.due")}</TableHead>
            <TableHead className="text-start">{t("settlements.table.status")}</TableHead>
            <TableHead className="text-start w-48">{t("settlements.table.action")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <EmptyState
              colSpan={8}
              title={t("settlements.table.emptyTitle")}
              description={t("settlements.table.emptyDesc")}
            />
          )}
          {rows.map((row, index) => (
            <TableRow key={row.doctorId}>
              <TableCell className="text-muted-foreground">{index + 1}</TableCell>
              <TableCell className="font-semibold">{row.doctor}</TableCell>
              <TableCell>
                {row.visits}
                {row.unpaidVisits > 0 && (
                  <div className="whitespace-nowrap text-xs text-warning">
                    {t("settlements.table.unpaidVisits", { number: row.unpaidVisits })}
                  </div>
                )}
              </TableCell>
              <TableCell className="whitespace-nowrap text-sm">
                {formatIQD(row.collected)}
              </TableCell>
              <TableCell className="whitespace-nowrap text-sm">
                {formatIQD(row.clinicShare)}
              </TableCell>
              <TableCell className="whitespace-nowrap text-sm font-semibold">
                {formatIQD(row.doctorDue)}
              </TableCell>
              <TableCell>
                {row.isPaid ? (
                  <Badge className="whitespace-nowrap bg-success/15 text-success">
                    {t("settlements.table.paid")}
                  </Badge>
                ) : (
                  <Badge className="whitespace-nowrap bg-warning/15 text-warning">
                    {t("settlements.table.pending")}
                  </Badge>
                )}
              </TableCell>
              <TableCell>
                {row.isPaid ? (
                  <span className="whitespace-nowrap text-xs text-muted-foreground">
                    {t("settlements.table.paidOn", { date: formatDate(row.paidAt) })}
                  </span>
                ) : (
                  <div className="flex flex-col items-start gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={!canPay || pending}
                      onClick={() => onPay(row)}
                    >
                      <CheckCircle2 className="h-4 w-4 me-1" />
                      {t("settlements.table.record")}
                    </Button>
                    {!canPay && (
                      <span className="whitespace-nowrap text-xs text-muted-foreground">
                        {t("settlements.payIn", { left: t("settlements.daysLeft", { count: daysLeft }) })}
                      </span>
                    )}
                  </div>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
