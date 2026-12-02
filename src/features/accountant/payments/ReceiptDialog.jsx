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
  return (
    <Dialog open={!!receipt} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="print-receipt max-w-sm">
        <DialogHeader className="text-right sm:text-right" data-print-hide>
          <DialogTitle>وصل استلام</DialogTitle>
          <DialogDescription>
            اطبع الوصل وسلّمه للمريض، أو أغلق النافذة إذا ما تحتاجه.
          </DialogDescription>
        </DialogHeader>

        {receipt && (
          <div className="space-y-3 rounded-md border p-4 text-sm print:border-0 print:p-0">
            <div className="text-center">
              <div className="text-base font-bold">مجمع الرحمة الطبي</div>
              <div className="font-semibold">وصل استلام</div>
              <div className="text-xs text-muted-foreground print:text-black">
                رقم {receipt.number} · {formatDateTime(receipt.at)}
              </div>
            </div>

            <div className="space-y-1 border-y py-3">
              <Row label="المريض" value={receipt.patient} />
              <Row label="الطبيب" value={receipt.doctor} />
              {receipt.items.map((item) => (
                <Row key={item.label} label={item.label} value={formatIQD(item.amount)} />
              ))}
              <Row label="الإجمالي" value={formatIQD(receipt.total)} bold />
            </div>

            <div className="space-y-1">
              <Row
                label="المبلغ المستلم"
                value={formatIQD(receipt.amount)}
                bold
              />
              {receipt.payments.length > 1 && (
                <div className="space-y-1 border-y py-2">
                  <div className="text-xs font-semibold">الدفعات</div>
                  {receipt.payments.map((p) => (
                    <Row
                      key={p.id}
                      label={`${formatDateTime(p.at)}${p.kind === "refund" ? " (استرجاع)" : ""}`}
                      value={`${p.amount < 0 ? "− " : ""}${formatIQD(Math.abs(p.amount))}`}
                    />
                  ))}
                </div>
              )}
              <Row label="المدفوع للفاتورة" value={formatIQD(receipt.paid)} />
              <Row label="المتبقي" value={formatIQD(receipt.remaining)} />
            </div>
          </div>
        )}

        <DialogFooter className="gap-2 sm:space-x-0" data-print-hide>
          <Button onClick={() => window.print()}>
            <Printer className="h-4 w-4 ml-2" />
            طباعة
          </Button>
          <Button variant="outline" onClick={onClose}>
            إغلاق
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
