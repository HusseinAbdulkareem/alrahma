import i18n from "@/i18n";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import FormField from "@/components/shared/FormField";
import NumberInput from "@/components/shared/NumberInput";
import { formatIQD } from "@/lib/utils";
import { validatePayment } from "@/pages/accountant/payments/schema";

const modes = {
  receive: {
    get title() { return i18n.t("accountant:payments.modal.receiveTitle"); },
    get submit() { return i18n.t("accountant:payments.modal.receiveSubmit"); },
    max: (invoice) => invoice.remaining,
    hint: (invoice) => i18n.t("accountant:payments.modal.receiveHint", { amount: formatIQD(invoice.remaining) }),
    requireNote: false,
  },
  refund: {
    get title() { return i18n.t("accountant:payments.modal.refundTitle"); },
    get submit() { return i18n.t("accountant:payments.modal.refundSubmit"); },
    max: (invoice) => invoice.paid,
    hint: (invoice) => i18n.t("accountant:payments.modal.refundHint", { amount: formatIQD(invoice.paid) }),
    requireNote: true,
  },
};

function PaymentForm({ target, pending, onClose, onSubmit }) {
  const { t } = useTranslation("accountant");
  const config = modes[target.mode];
  const max = config.max(target.invoice);
  const [form, setForm] = useState({ amount: String(max), note: "" });
  const [errors, setErrors] = useState({});

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { data, errors } = validatePayment(form, {
      max,
      requireNote: config.requireNote,
    });
    if (data) onSubmit(data);
    else setErrors(errors);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label={t("payments.modal.amount")} htmlFor="amount" error={errors.amount}>
        <NumberInput
          id="amount"
          value={form.amount}
          onValueChange={(v) => setField("amount", v)}
        />
      </FormField>

      {config.requireNote && (
        <FormField label={t("payments.modal.reason")} htmlFor="note" error={errors.note}>
          <Input
            id="note"
            maxLength={255}
            placeholder={t("payments.modal.reasonExample")}
            value={form.note}
            onChange={(e) => setField("note", e.target.value)}
          />
        </FormField>
      )}

      <DialogFooter className="gap-2 sm:space-x-0">
        <Button type="submit" disabled={pending}>{config.submit}</Button>
        <Button type="button" variant="outline" onClick={onClose}>
          {t("payments.modal.cancel")}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function PaymentModal({ target, pending, onClose, onSubmit }) {
  const config = target ? modes[target.mode] : modes.receive;

  return (
    <Dialog open={!!target} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-start sm:text-start">
          <DialogTitle>{config.title}</DialogTitle>
          <DialogDescription>
            {target ? `${target.invoice.patient} · ${config.hint(target.invoice)}` : ""}
          </DialogDescription>
        </DialogHeader>
        {target && (
          <PaymentForm target={target} pending={pending} onClose={onClose} onSubmit={onSubmit} />
        )}
      </DialogContent>
    </Dialog>
  );
}
