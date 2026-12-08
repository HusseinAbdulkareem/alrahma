import { useTranslation } from "react-i18next";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDateTime, formatIQD } from "@/lib/utils";

function Row({ label, value, bold }) {
  return (
    <div className={`flex justify-between gap-3 ${bold ? "font-bold" : ""}`}>
      <span className="text-muted-foreground print:text-black">{label}</span>
      <span className="whitespace-nowrap">{value}</span>
    </div>
  );
}

export default function ReceiptDialog({ receipt, onClose }) {
  const { t } = useTranslation("accountant");
  const isRefund = receipt?.kind === "refund";
  const title = t(isRefund ? "receipt.refundTitle" : "receipt.title");
  return (
    <Dialog open={!!receipt} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="print-receipt max-w-sm">
        <DialogHeader className="text-start sm:text-start" data-print-hide>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {t("receipt.description")}
          </DialogDescription>
        </DialogHeader>

        {receipt && (
          <div className="space-y-3 rounded-md border p-4 text-sm print:border-0 print:p-0">
            <div className="text-center">
              <div className="text-base font-bold">{t("receipt.clinic")}</div>
              <div className="font-semibold">{title}</div>
              <div className="text-xs text-muted-foreground print:text-black">
                {t("receipt.number", { number: receipt.number })} · {formatDateTime(receipt.at)}
              </div>
            </div>

            <div className="space-y-1 border-y py-3">
              <Row label={t("receipt.patient")} value={receipt.patient} />
              <Row label={t("receipt.doctor")} value={receipt.doctor} />
              {receipt.items.map((item) => (
                <Row
                  key={item.id ?? item.type}
                  label={item.label ?? t("payments.consultation")}
                  value={formatIQD(item.amount)}
                />
              ))}
              {receipt.discount > 0 && (
                <Row label={t("receipt.discount")} value={`− ${formatIQD(receipt.discount)}`} />
              )}
              <Row label={t("receipt.total")} value={formatIQD(receipt.total)} bold />
            </div>

            <div className="space-y-1">
              <Row
                label={t(isRefund ? "receipt.refunded" : "receipt.received")}
                value={formatIQD(receipt.amount)}
                bold
              />
              {receipt.note && <Row label={t("receipt.note")} value={receipt.note} />}
              <Row label={t("receipt.by")} value={receipt.by} />
              {receipt.payments.length > 1 && (
                <div className="space-y-1 border-y py-2">
                  <div className="text-xs font-semibold">{t("receipt.payments")}</div>
                  {receipt.payments.map((p) => (
                    <Row
                      key={p.id}
                      label={`${formatDateTime(p.at)}${p.kind === "refund" ? ` (${t("receipt.refund")})` : ""}`}
                      value={`${p.amount < 0 ? "− " : ""}${formatIQD(Math.abs(p.amount))}`}
                    />
                  ))}
                </div>
              )}
              <Row label={t("receipt.paidToDate")} value={formatIQD(receipt.paid)} />
              <Row label={t("receipt.remaining")} value={formatIQD(receipt.remaining)} />
            </div>
          </div>
        )}

        <DialogFooter className="gap-2 sm:space-x-0" data-print-hide>
          <Button onClick={() => window.print()}>
            <Printer className="h-4 w-4 me-2" />
            {t("receipt.print")}
          </Button>
          <Button variant="outline" onClick={onClose}>
            {t("receipt.close")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
