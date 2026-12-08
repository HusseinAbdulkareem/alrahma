import { useTranslation } from "react-i18next";
import { ArrowDownToLine, Printer, Undo2, Wallet } from "lucide-react";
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
import DatePicker from "@/components/shared/DatePicker";
import QueryState from "@/components/shared/QueryState";
import StatCard from "@/components/shared/StatCard";
import TablePagination from "@/components/shared/TablePagination";
import { usePagination } from "@/hooks/usePagination";
import { formatDateTime, formatIQD, today } from "@/lib/utils";

function Movements({ items, onPrint }) {
  const { t } = useTranslation("accountant");
  const pager = usePagination(items, 10);

  return (
    <Card className="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-start w-12">#</TableHead>
            <TableHead className="text-start">{t("reports.cashbox.time")}</TableHead>
            <TableHead className="text-start">{t("payments.table.patient")}</TableHead>
            <TableHead className="text-start">{t("reports.cashbox.kind")}</TableHead>
            <TableHead className="text-start">{t("reports.cashbox.amount")}</TableHead>
            <TableHead className="text-start">{t("receipt.by")}</TableHead>
            <TableHead className="text-start">{t("receipt.note")}</TableHead>
            <TableHead className="text-start w-16">{t("payments.table.actions")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.length === 0 && (
            <EmptyState
              colSpan={8}
              title={t("reports.cashbox.emptyTitle")}
              description={t("reports.cashbox.emptyDesc")}
            />
          )}
          {pager.items.map((row, index) => (
            <TableRow key={row.id}>
              <TableCell className="text-muted-foreground">{pager.offset + index + 1}</TableCell>
              <TableCell className="whitespace-nowrap text-sm">{formatDateTime(row.at)}</TableCell>
              <TableCell className="font-semibold">{row.patient}</TableCell>
              <TableCell>
                <Badge
                  className={`whitespace-nowrap ${
                    row.kind === "refund" ? "bg-destructive/15 text-destructive" : "bg-success/15 text-success"
                  }`}
                >
                  {t(row.kind === "refund" ? "receipt.refund" : "reports.cashbox.payment")}
                </Badge>
              </TableCell>
              <TableCell className="whitespace-nowrap text-sm">{formatIQD(row.amount)}</TableCell>
              <TableCell className="text-sm">{row.by}</TableCell>
              <TableCell className="text-sm text-muted-foreground">{row.note}</TableCell>
              <TableCell>
                <Button
                  size="icon"
                  variant="ghost"
                  title={t("receipt.print")}
                  aria-label={t("receipt.print")}
                  onClick={() => onPrint(row.id)}
                >
                  <Printer className="h-4 w-4" />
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

// ما دخل الصندوق وخرج منه فعلًا في يوم محدد (حسب وقت القبض)
export default function Cashbox({ query, date, onDateChange, onPrint }) {
  const { t } = useTranslation("accountant");
  const data = query.data;

  return (
    <div className="space-y-4">
      <DatePicker
        className="w-44"
        aria-label={t("reports.cashbox.date")}
        value={date}
        max={today()}
        onChange={(value) => value && onDateChange(value)}
      />

      <QueryState query={query}>
        {data && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <StatCard
                icon={ArrowDownToLine}
                label={t("reports.cashbox.received")}
                value={formatIQD(data.received)}
                hint={t("reports.cashbox.split", { cash: formatIQD(data.cash), online: formatIQD(data.online) })}
              />
              <StatCard icon={Undo2} label={t("reports.cashbox.refunded")} value={formatIQD(data.refunded)} />
              <StatCard icon={Wallet} label={t("reports.cashbox.net")} value={formatIQD(data.net)} />
            </div>

            {data.byUser.length > 0 && (
              <Card className="p-4">
                <div className="mb-2 font-semibold">{t("reports.cashbox.byUser")}</div>
                <ul className="divide-y text-sm">
                  {data.byUser.map((user) => (
                    <li key={user.by} className="flex flex-wrap justify-between gap-2 py-2">
                      <span>{user.by}</span>
                      <span className="text-muted-foreground">
                        {t("reports.cashbox.userTotals", {
                          received: formatIQD(user.received),
                          refunded: formatIQD(user.refunded),
                        })}
                      </span>
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            <Movements items={data.items} onPrint={onPrint} />
          </div>
        )}
      </QueryState>
    </div>
  );
}
