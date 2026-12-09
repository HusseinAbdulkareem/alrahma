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
import TablePagination from "@/components/shared/TablePagination";
import { formatDateTime, formatIQD } from "@/lib/utils";

export default function PharmacySalesTable({ rows, pager }) {
  const { t } = useTranslation("accountant");

  return (
    <Card className="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-start">{t("pharmacy.table.id")}</TableHead>
            <TableHead className="text-start">{t("pharmacy.table.date")}</TableHead>
            <TableHead className="text-start">{t("pharmacy.table.patient")}</TableHead>
            <TableHead className="text-start">{t("pharmacy.table.items")}</TableHead>
            <TableHead className="text-start">{t("pharmacy.table.by")}</TableHead>
            <TableHead className="text-start">{t("pharmacy.table.total")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && (
            <EmptyState
              colSpan={6}
              title={t("pharmacy.table.emptyTitle")}
              description={t("pharmacy.table.emptyDesc")}
            />
          )}
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell className="text-muted-foreground">{row.prescriptionId}</TableCell>
              <TableCell className="whitespace-nowrap text-sm">{formatDateTime(row.dispensedAt)}</TableCell>
              <TableCell>
                <div className="font-medium">{row.patient}</div>
                <div className="text-xs text-muted-foreground">{row.doctor}</div>
              </TableCell>
              <TableCell className="text-sm">
                {row.items.map((item) => (
                  <div key={item.name}>
                    {item.name}
                    <span className="text-xs text-muted-foreground">
                      {" "}× {item.qty}
                      {item.unitPrice != null && ` · ${formatIQD(item.unitPrice)}`}
                    </span>
                  </div>
                ))}
              </TableCell>
              <TableCell className="text-sm">{row.dispensedBy}</TableCell>
              <TableCell className="whitespace-nowrap text-sm font-semibold">
                {row.total > 0 ? (
                  formatIQD(row.total)
                ) : (
                  <Badge className="bg-muted text-muted-foreground">{t("pharmacy.table.unpriced")}</Badge>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <TablePagination pager={pager} />
    </Card>
  );
}
