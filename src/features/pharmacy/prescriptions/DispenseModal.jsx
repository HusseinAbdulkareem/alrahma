import { useTranslation } from "react-i18next";
import { useState } from "react";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import NumberInput from "@/components/shared/NumberInput";
import { formatDateTime } from "@/lib/utils";
import { statuses, validateDispense } from "@/pages/pharmacy/prescriptions/schema";

function DispenseForm({ prescription, pending, onClose, onSubmit }) {
  const { t } = useTranslation("pharmacy");
  const [form, setForm] = useState(
    Object.fromEntries(prescription.items.map((i) => [String(i.id), String(i.qty)])),
  );
  const [errors, setErrors] = useState({});

  const setQty = (id, value) => {
    setForm((prev) => ({ ...prev, [id]: value }));
    setErrors((prev) => ({ ...prev, [id]: undefined, general: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { data, errors } = validateDispense(form, prescription.items);
    if (data) onSubmit(data);
    else setErrors(errors);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-3">
        {prescription.items.map((item) => (
          <div key={item.id} className="rounded-md border p-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-semibold">
                  {item.name}
                </div>
                <div className="text-xs text-muted-foreground">{item.dose}</div>
              </div>
              <div className="w-28 shrink-0 space-y-1">
                <div className="text-xs text-muted-foreground">
                  {t("prescriptions.modal.requested", { qty: item.qty })}
                </div>
                <NumberInput
                  aria-label={t("prescriptions.modal.qtyLabel", { name: item.name })}
                  value={form[String(item.id)]}
                  onValueChange={(v) => setQty(String(item.id), v)}
                />
              </div>
            </div>
            {errors[String(item.id)] && (
              <p className="mt-1 flex items-center gap-1 text-xs text-destructive">
                <AlertCircle className="h-3.5 w-3.5" />
                {errors[String(item.id)]}
              </p>
            )}
          </div>
        ))}
      </div>

      {errors.general && (
        <p className="flex items-center gap-1 text-sm text-destructive">
          <AlertCircle className="h-4 w-4" />
          {errors.general}
        </p>
      )}

      <DialogFooter className="gap-2 sm:space-x-0">
        <Button type="submit" disabled={pending}>{t("prescriptions.modal.confirm")}</Button>
        <Button type="button" variant="outline" onClick={onClose}>
          {t("prescriptions.modal.cancel")}
        </Button>
      </DialogFooter>
    </form>
  );
}

function Details({ prescription, onClose }) {
  const { t } = useTranslation("pharmacy");
  const isDispensed = prescription.status === "dispensed";
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {prescription.items.map((item) => (
          <div key={item.id} className="rounded-md border p-3">
            <div className="font-semibold">
              {item.name}
            </div>
            <div className="text-xs text-muted-foreground">{item.dose}</div>
            <div className="mt-1 text-sm">
              {isDispensed
                ? t("prescriptions.modal.dispensedOf", { done: item.dispensedQty, qty: item.qty })
                : t("prescriptions.modal.requiredQty", { qty: item.qty })}
            </div>
          </div>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">
        {isDispensed
          ? t("prescriptions.modal.dispensedNote", { date: formatDateTime(prescription.dispensedAt), by: prescription.dispensedBy })
          : t(prescription.status === "cancelled" ? "prescriptions.modal.cancelledNote" : "prescriptions.modal.expiredNote")}
      </p>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          {t("prescriptions.modal.close")}
        </Button>
      </DialogFooter>
    </div>
  );
}

export default function DispenseModal({ target, pending, onClose, onSubmit }) {
  const { t } = useTranslation("pharmacy");
  const isReady = target?.status === "ready";

  return (
    <Dialog open={!!target} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-start sm:text-start">
          <DialogTitle>
            {target ? t("prescriptions.modal.title", { id: target.id, status: statuses[target.status].label }) : ""}
          </DialogTitle>
          <DialogDescription>
            {target ? `${target.patient} · ${target.doctor}` : ""}
            {isReady
              ? t("prescriptions.modal.hint")
              : ""}
          </DialogDescription>
        </DialogHeader>
        {target &&
          (isReady ? (
            <DispenseForm prescription={target} pending={pending} onClose={onClose} onSubmit={onSubmit} />
          ) : (
            <Details prescription={target} onClose={onClose} />
          ))}
      </DialogContent>
    </Dialog>
  );
}
