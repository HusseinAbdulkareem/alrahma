import { useTranslation } from "react-i18next";
import { useState } from "react";
import { AlertCircle, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import NumberInput from "@/components/shared/NumberInput";
import { formatDateTime, formatIQD } from "@/lib/utils";
import {
  statuses,
  validateDispense,
} from "@/pages/pharmacy/prescriptions/schema";

function PastDispenses({ prescription, pending, onRevert }) {
  const { t } = useTranslation("pharmacy");
  const [reverting, setReverting] = useState(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  if (!prescription.dispenses?.length) return null;

  const confirm = () => {
    if (reason.trim().length < 3)
      return setError(t("prescriptions.modal.reasonRequired"));
    onRevert(reverting, reason.trim());
  };

  return (
    <div className="space-y-1 rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
      <div className="font-medium text-foreground">
        {t("prescriptions.modal.pastTitle")}
      </div>
      {prescription.dispenses.map((d) => (
        <div key={d.id} className="flex items-center justify-between gap-2">
          <span>
            {formatDateTime(d.at)}
            {d.by ? ` · ${d.by}` : ""}
          </span>
          <span className="flex items-center gap-2">
            {formatIQD(d.total)}
            {d.canRevert && onRevert && reverting !== d.id && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="h-6 px-2 text-xs text-destructive hover:text-destructive"
                onClick={() => setReverting(d.id)}
              >
                <Undo2 className="h-3 w-3 me-1" />
                {t("prescriptions.modal.revert")}
              </Button>
            )}
          </span>
        </div>
      ))}
      {reverting && (
        <div className="space-y-2 rounded-md border border-destructive/30 bg-background p-2">
          <Label htmlFor="revertReason" className="text-xs text-foreground">
            {t("prescriptions.modal.revertReason")}
          </Label>
          <Input
            id="revertReason"
            maxLength={255}
            value={reason}
            placeholder={t("prescriptions.modal.revertPlaceholder")}
            onChange={(e) => {
              setReason(e.target.value);
              setError("");
            }}
          />
          <p className="text-[11px]">{t("prescriptions.modal.revertNote")}</p>
          {error && <p className="text-destructive">{error}</p>}
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant="destructive"
              disabled={pending}
              onClick={confirm}
            >
              {t("prescriptions.modal.revertConfirm")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setReverting(null);
                setReason("");
                setError("");
              }}
            >
              {t("prescriptions.modal.cancel")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function DispenseForm({ prescription, pending, onClose, onSubmit, onRevert }) {
  const { t } = useTranslation("pharmacy");
  // ما بقي منه شيء فقط: الدفعات السابقة صرفت ولا تُعاد
  const items = prescription.items.filter((i) => i.remaining > 0);
  const [form, setForm] = useState(
    Object.fromEntries(
      items.flatMap((i) => {
        const price = i.catalogPrice ?? i.unitPrice;
        return [
          [String(i.id), String(i.remaining)],
          [`p${i.id}`, price != null ? String(price) : ""],
        ];
      }),
    ),
  );
  const [close, setClose] = useState(false);
  const [errors, setErrors] = useState({});

  const setQty = (id, value) => {
    setForm((prev) => ({ ...prev, [id]: value }));
    setErrors((prev) => ({ ...prev, [id]: undefined, general: undefined }));
  };

  // المبلغ المطلوب من المريض عن هذه الدفعة يتحدث مع الكمية والسعر
  const total = items.reduce(
    (sum, i) =>
      sum + (Number(form[String(i.id)]) || 0) * (Number(form[`p${i.id}`]) || 0),
    0,
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    const { data, errors } = validateDispense(form, items);
    if (data) onSubmit({ ...data, close });
    else setErrors(errors);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PastDispenses
        prescription={prescription}
        pending={pending}
        onRevert={onRevert}
      />
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="rounded-md border p-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-semibold">{item.name}</div>
                <div className="text-xs text-muted-foreground">{item.dose}</div>
                <div className="mt-1 text-xs text-muted-foreground">
                  {item.remaining === item.qty
                    ? t("prescriptions.modal.requested", { qty: item.qty })
                    : t("prescriptions.modal.remainingOf", {
                        remaining: item.remaining,
                        qty: item.qty,
                      })}
                  {item.stock != null &&
                    ` · ${t("prescriptions.modal.inStock", { qty: item.stock })}`}
                </div>
              </div>
              <div className="grid shrink-0 grid-cols-2 gap-2">
                <div className="w-20 space-y-1">
                  <div className="text-xs text-muted-foreground">
                    {t("prescriptions.modal.qty")}
                  </div>
                  <NumberInput
                    aria-label={t("prescriptions.modal.qtyLabel", {
                      name: item.name,
                    })}
                    value={form[String(item.id)]}
                    onValueChange={(v) => setQty(String(item.id), v)}
                  />
                </div>
                <div className="w-28 space-y-1">
                  <div className="text-xs text-muted-foreground">
                    {t("prescriptions.modal.unitPrice")}
                  </div>
                  <NumberInput
                    aria-label={t("prescriptions.modal.priceLabel", {
                      name: item.name,
                    })}
                    value={form[`p${item.id}`]}
                    onValueChange={(v) => setQty(`p${item.id}`, v)}
                  />
                </div>
              </div>
            </div>
            {[errors[String(item.id)], errors[`p${item.id}`]]
              .filter(Boolean)
              .map((message) => (
                <p
                  key={message}
                  className="mt-1 flex items-center gap-1 text-xs text-destructive"
                >
                  <AlertCircle className="h-3.5 w-3.5" />
                  {message}
                </p>
              ))}
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between rounded-md bg-muted px-3 py-2">
        <span className="text-sm font-medium">
          {t("prescriptions.modal.batchTotal")}
        </span>
        <span className="text-base font-bold">{formatIQD(total)}</span>
      </div>

      {/* يظهر لما يبقى دواء دون صرف: تبقى الوصفة مفتوحة للباقي إلا إذا أُنهيت */}
      {items.some((i) => (Number(form[String(i.id)]) || 0) < i.remaining) && (
        <div className="flex items-start gap-2 rounded-md border border-warning/40 bg-warning/10 p-3">
          <Checkbox
            id="close"
            checked={close}
            onCheckedChange={(v) => setClose(v === true)}
            className="mt-0.5"
          />
          <Label htmlFor="close" className="text-sm font-normal leading-snug">
            {t("prescriptions.modal.closeLabel")}
            <span className="block text-xs text-muted-foreground">
              {close
                ? t("prescriptions.modal.closeOn")
                : t("prescriptions.modal.closeOff")}
            </span>
          </Label>
        </div>
      )}

      {errors.general && (
        <p className="flex items-center gap-1 text-sm text-destructive">
          <AlertCircle className="h-4 w-4" />
          {errors.general}
        </p>
      )}

      <DialogFooter className="gap-2 sm:space-x-0">
        <Button type="submit" disabled={pending}>
          {t("prescriptions.modal.confirm")}
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          {t("prescriptions.modal.cancel")}
        </Button>
      </DialogFooter>
    </form>
  );
}

function Details({ prescription, pending, onClose, onRevert }) {
  const { t } = useTranslation("pharmacy");
  const isDispensed = prescription.status === "dispensed";
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {prescription.items.map((item) => (
          <div key={item.id} className="rounded-md border p-3">
            <div className="font-semibold">{item.name}</div>
            <div className="text-xs text-muted-foreground">{item.dose}</div>
            <div className="mt-1 text-sm">
              {isDispensed
                ? t("prescriptions.modal.dispensedOf", {
                    done: item.dispensedQty,
                    qty: item.qty,
                  })
                : t("prescriptions.modal.requiredQty", { qty: item.qty })}
            </div>
            {isDispensed && item.unitPrice != null && (
              <div className="text-xs text-muted-foreground">
                {t("prescriptions.modal.lineTotal", {
                  price: formatIQD(item.unitPrice),
                  total: formatIQD(item.lineTotal),
                })}
              </div>
            )}
          </div>
        ))}
      </div>
      {isDispensed && (
        <PastDispenses
          prescription={prescription}
          pending={pending}
          onRevert={onRevert}
        />
      )}
      {isDispensed && (
        <div className="flex items-center justify-between rounded-md bg-muted px-3 py-2">
          <span className="text-sm font-medium">
            {t("prescriptions.modal.total")}
          </span>
          <span className="text-base font-bold">
            {formatIQD(prescription.total)}
          </span>
        </div>
      )}
      <p className="text-sm text-muted-foreground">
        {isDispensed
          ? t("prescriptions.modal.dispensedNote", {
              date: formatDateTime(prescription.dispensedAt),
              by: prescription.dispensedBy,
            })
          : t(
              prescription.status === "cancelled"
                ? "prescriptions.modal.cancelledNote"
                : "prescriptions.modal.expiredNote",
            )}
      </p>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          {t("prescriptions.modal.close")}
        </Button>
      </DialogFooter>
    </div>
  );
}

export default function DispenseModal({
  target,
  pending,
  onClose,
  onSubmit,
  onRevert,
}) {
  const { t } = useTranslation("pharmacy");
  const isReady = target?.status === "ready" || target?.status === "partial";

  return (
    <Dialog open={!!target} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-start sm:text-start">
          <DialogTitle>
            {target
              ? t("prescriptions.modal.title", {
                  id: target.id,
                  status: statuses[target.status].label,
                })
              : ""}
          </DialogTitle>
          <DialogDescription>
            {target ? `${target.patient} · ${target.doctor}` : ""}
            {isReady ? t("prescriptions.modal.hint") : ""}
          </DialogDescription>
        </DialogHeader>
        {target &&
          (isReady ? (
            <DispenseForm
              prescription={target}
              pending={pending}
              onClose={onClose}
              onSubmit={onSubmit}
              onRevert={onRevert}
            />
          ) : (
            <Details
              prescription={target}
              pending={pending}
              onClose={onClose}
              onRevert={onRevert}
            />
          ))}
      </DialogContent>
    </Dialog>
  );
}
