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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
    max: (invoice) => invoice.refundable,
    hint: (invoice) => i18n.t("accountant:payments.modal.refundHint", { amount: formatIQD(invoice.refundable) }),
    requireNote: true,
  },
};

function PaymentForm({ target, pending, onClose, onSubmit }) {
  const { t } = useTranslation("accountant");
  const config = modes[target.mode];
  const max = config.max(target.invoice);
  const [form, setForm] = useState({ amount: String(max), note: "" });
  // الاسترجاع: يُختار ما يُرجَع (الكشفية أو تحليل) بدل كتابة السبب
  const [reason, setReason] = useState("");
  const refundItems = (target.invoice.items ?? []).filter((item) => !item.served).map((item) => ({
    key: item.type === "consultation" ? "consultation" : `service:${item.id}`,
    label: item.type === "consultation" ? t("payments.consultation") : item.label,
    amount: item.amount,
  }));

  const pickReason = (key) => {
    setReason(key);
    setErrors((prev) => ({ ...prev, note: undefined }));
    const item = refundItems.find((i) => i.key === key);
    if (item) setField("amount", String(Math.min(item.amount, max)));
  };

  const noteFor = () => {
    const item = refundItems.find((i) => i.key === reason);
    return item ? t("payments.modal.refundFor", { item: item.label }) : form.note;
  };
  const [errors, setErrors] = useState({});

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { data, errors } = validatePayment({ ...form, note: config.requireNote ? noteFor() : form.note }, {
      max,
      requireNote: config.requireNote,
    });
    if (data) onSubmit(data);
    else setErrors(config.requireNote && reason === "" && errors.note ? { ...errors, note: t("payments.modal.pickReason") } : errors);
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
        <>
          <FormField label={t("payments.modal.reason")} htmlFor="reason" error={reason !== "other" ? errors.note : undefined}>
            <Select value={reason} onValueChange={pickReason}>
              <SelectTrigger id="reason">
                <SelectValue placeholder={t("payments.modal.pickReason")} />
              </SelectTrigger>
              <SelectContent>
                {refundItems.map((item) => (
                  <SelectItem key={item.key} value={item.key}>
                    {t("payments.modal.refundFor", { item: item.label })}
                  </SelectItem>
                ))}
                <SelectItem value="other">{t("payments.modal.otherReason")}</SelectItem>
              </SelectContent>
            </Select>
          </FormField>
          {reason === "other" && (
            <FormField label={t("payments.modal.otherReason")} htmlFor="note" error={errors.note}>
              <Input
                id="note"
                maxLength={255}
                placeholder={t("payments.modal.reasonExample")}
                value={form.note}
                onChange={(e) => setField("note", e.target.value)}
              />
            </FormField>
          )}
        </>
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
