import { useState } from "react";
import { useTranslation } from "react-i18next";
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
import { validateDiscount } from "@/pages/accountant/payments/schema";

// لا يتجاوز الخصم ما لم يُدفع بعد
const maxDiscount = (invoice) => invoice.subtotal - invoice.paid;

function DiscountForm({ invoice, pending, onClose, onSubmit }) {
  const { t } = useTranslation("accountant");
  const [form, setForm] = useState({
    amount: String(invoice.discount || ""),
    reason: invoice.discountReason ?? "",
  });
  const [errors, setErrors] = useState({});

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { data, errors } = validateDiscount(form, { max: maxDiscount(invoice) });
    if (data) onSubmit(data);
    else setErrors(errors);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label={t("payments.discount.amount")} htmlFor="discount-amount" error={errors.amount}>
        <NumberInput
          id="discount-amount"
          value={form.amount}
          onValueChange={(v) => setField("amount", v)}
        />
      </FormField>

      <FormField label={t("payments.discount.reason")} htmlFor="discount-reason" error={errors.reason}>
        <Input
          id="discount-reason"
          maxLength={255}
          placeholder={t("payments.discount.reasonExample")}
          value={form.reason}
          onChange={(e) => setField("reason", e.target.value)}
        />
      </FormField>

      <DialogFooter className="gap-2 sm:space-x-0">
        <Button type="submit" disabled={pending}>{t("payments.discount.submit")}</Button>
        <Button type="button" variant="outline" onClick={onClose}>
          {t("payments.modal.cancel")}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function DiscountModal({ invoice, pending, onClose, onSubmit }) {
  const { t } = useTranslation("accountant");
  return (
    <Dialog open={!!invoice} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-start sm:text-start">
          <DialogTitle>{t("payments.discount.title")}</DialogTitle>
          <DialogDescription>
            {invoice
              ? `${invoice.patient} · ${t("payments.discount.hint", { amount: formatIQD(maxDiscount(invoice)) })}`
              : ""}
          </DialogDescription>
        </DialogHeader>
        {invoice && (
          <DiscountForm invoice={invoice} pending={pending} onClose={onClose} onSubmit={onSubmit} />
        )}
      </DialogContent>
    </Dialog>
  );
}
