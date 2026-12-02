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
    title: "استلام دفعة",
    submit: "تسجيل الدفعة",
    max: (invoice) => invoice.remaining,
    hint: (invoice) => `المتبقي على الفاتورة ${formatIQD(invoice.remaining)}`,
    requireNote: false,
  },
  refund: {
    title: "استرجاع مبلغ",
    submit: "تسجيل الاسترجاع",
    max: (invoice) => invoice.paid,
    hint: (invoice) => `المدفوع للمريض لحد الآن ${formatIQD(invoice.paid)}`,
    requireNote: true,
  },
};

function PaymentForm({ target, onClose, onSubmit }) {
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
      <FormField label="المبلغ (د.ع)" htmlFor="amount" error={errors.amount}>
        <NumberInput
          id="amount"
          value={form.amount}
          onValueChange={(v) => setField("amount", v)}
        />
      </FormField>

      {config.requireNote && (
        <FormField label="سبب الاسترجاع" htmlFor="note" error={errors.note}>
          <Input
            id="note"
            placeholder="مثال: إلغاء الموعد"
            value={form.note}
            onChange={(e) => setField("note", e.target.value)}
          />
        </FormField>
      )}

      <DialogFooter className="gap-2 sm:space-x-0">
        <Button type="submit">{config.submit}</Button>
        <Button type="button" variant="outline" onClick={onClose}>
          إلغاء
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function PaymentModal({ target, onClose, onSubmit }) {
  const config = target ? modes[target.mode] : modes.receive;

  return (
    <Dialog open={!!target} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-right sm:text-right">
          <DialogTitle>{config.title}</DialogTitle>
          <DialogDescription>
            {target ? `${target.invoice.patient} · ${config.hint(target.invoice)}` : ""}
          </DialogDescription>
        </DialogHeader>
        {target && (
          <PaymentForm target={target} onClose={onClose} onSubmit={onSubmit} />
        )}
      </DialogContent>
    </Dialog>
  );
}
