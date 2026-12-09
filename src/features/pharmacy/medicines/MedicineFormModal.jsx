import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import DatePicker from "@/components/shared/DatePicker";
import FormField from "@/components/shared/FormField";
import NumberInput from "@/components/shared/NumberInput";
import { validateMedicine } from "@/pages/pharmacy/medicines/schema";

const emptyForm = { name: "", unitPrice: "", stock: "", expiresAt: "", isActive: true };

function MedicineForm({ medicine, pending, onClose, onSubmit }) {
  const { t } = useTranslation("pharmacy");
  const [form, setForm] = useState(
    medicine?.id
      ? { ...medicine, unitPrice: String(medicine.unitPrice), stock: String(medicine.stock) }
      : emptyForm,
  );
  const [errors, setErrors] = useState({});

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const submit = (e) => {
    e.preventDefault();
    const { data, errors } = validateMedicine(form);
    if (data) onSubmit(data);
    else setErrors(errors);
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <FormField label={t("medicines.form.name")} htmlFor="name" error={errors.name}>
        <Input
          id="name"
          maxLength={150}
          placeholder={t("medicines.form.namePlaceholder")}
          value={form.name}
          onChange={(e) => setField("name", e.target.value)}
        />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label={t("medicines.form.price")} htmlFor="unitPrice" error={errors.unitPrice}>
          <NumberInput id="unitPrice" value={form.unitPrice} onValueChange={(v) => setField("unitPrice", v)} />
        </FormField>
        <FormField label={t("medicines.form.stock")} htmlFor="stock" error={errors.stock}>
          <NumberInput id="stock" value={form.stock} onValueChange={(v) => setField("stock", v)} />
        </FormField>
      </div>
      <FormField label={t("medicines.form.expiresAt")} htmlFor="expiresAt" error={errors.expiresAt}>
        <DatePicker
          id="expiresAt"
          value={form.expiresAt}
          onChange={(v) => setField("expiresAt", v)}
          placeholder={t("medicines.form.expiresAt")}
        />
      </FormField>
      <DialogFooter className="gap-2 sm:space-x-0">
        <Button type="submit" disabled={pending}>{t("medicines.form.save")}</Button>
        <Button type="button" variant="outline" onClick={onClose}>{t("medicines.form.cancel")}</Button>
      </DialogFooter>
    </form>
  );
}

export default function MedicineFormModal({ target, pending, onClose, onSubmit }) {
  const { t } = useTranslation("pharmacy");
  return (
    <Dialog open={!!target} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-start sm:text-start">
          <DialogTitle>{target?.id ? t("medicines.form.editTitle") : t("medicines.form.addTitle")}</DialogTitle>
        </DialogHeader>
        {target && <MedicineForm medicine={target} pending={pending} onClose={onClose} onSubmit={onSubmit} />}
      </DialogContent>
    </Dialog>
  );
}
