import { useTranslation } from "react-i18next";
import { Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDate, formatIQD } from "@/lib/utils";

// مبالغ مدفوعة عن مواعيد أُلغيت وتنتظر الإرجاع. تختفي البطاقة إن لم يوجد شيء
export default function RefundsDue({ rows, onRefund }) {
  const { t } = useTranslation("accountant");
  if (rows.length === 0) return null;

  return (
    <Card className="border-warning/50 p-4">
      <div className="font-semibold">{t("payments.refundsDue.title")}</div>
      <div className="text-sm text-muted-foreground">{t("payments.refundsDue.subtitle")}</div>
      <ul className="mt-3 divide-y">
        {rows.map((row) => (
          <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <div className="text-sm">
              <span className="font-semibold">{row.patient}</span>
              <span className="text-muted-foreground">
                {" · "}
                <span dir="ltr">{row.phone}</span>
                {" · "}
                {row.doctor} · {formatDate(row.date)}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="whitespace-nowrap text-sm font-semibold">{formatIQD(row.paid)}</span>
              <Button size="sm" variant="outline" onClick={() => onRefund(row)}>
                <Undo2 className="h-4 w-4 me-1" />
                {t("payments.table.refund")}
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
