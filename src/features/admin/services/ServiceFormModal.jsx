import { useTranslation } from "react-i18next";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import FormField from "@/components/shared/FormField";
import NumberInput from "@/components/shared/NumberInput";
import {
  categories,
  currencies,
  validateService,
} from "@/pages/admin/services/schema";

const emptyForm = {
  name: "",
  category: "",
  price: "",
  currency: "IQD",
  isActive: true,
};

function ServiceForm({ service, onClose, onSubmit }) {
  const { t } = useTranslation("admin");
  const [form, setForm] = useState(
    service ? { ...service, price: String(service.price) } : emptyForm,
  );
  const [errors, setErrors] = useState({});

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { data, errors } = validateService(form);
    if (data) onSubmit(data);
    else setErrors(errors);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label={t("services.form.name")} htmlFor="name" error={errors.name}>
        <Input
          id="name"
          value={form.name}
          onChange={(e) => setField("name", e.target.value)}
        />
      </FormField>

      <FormField label={t("services.form.category")} htmlFor="category" error={errors.category}>
        <Select
          value={form.category}
          onValueChange={(value) => setField("category", value)}
        >
          <SelectTrigger id="category">
            <SelectValue placeholder={t("services.form.pickCategory")} />
          </SelectTrigger>
          <SelectContent>
            {categories.map((c) => (
              <SelectItem key={c.value} value={c.value}>
                {c.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <div className="grid grid-cols-2 gap-3">
        <FormField label={t("services.form.price")} htmlFor="price" error={errors.price}>
          <NumberInput
            id="price"
            decimal
            value={form.price}
            onValueChange={(value) => setField("price", value)}
          />
        </FormField>
        <FormField label={t("services.form.currency")} htmlFor="currency" error={errors.currency}>
          <Select
            value={form.currency}
            onValueChange={(value) => setField("currency", value)}
          >
            <SelectTrigger id="currency">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {currencies.map((c) => (
                <SelectItem key={c.value} value={c.value}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
      </div>

      <Label className="flex cursor-pointer items-center gap-2">
        <input
          type="checkbox"
          className="h-4 w-4 accent-primary"
          checked={form.isActive}
          onChange={(e) => setField("isActive", e.target.checked)}
        />
        {t("services.form.active")}
      </Label>

      <DialogFooter className="gap-2 sm:space-x-0">
        <Button type="submit">{t("services.form.save")}</Button>
        <Button type="button" variant="outline" onClick={onClose}>
          {t("services.form.cancel")}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function ServiceFormModal({ open, service, onClose, onSubmit }) {
  const { t } = useTranslation("admin");
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader className="text-start sm:text-start">
          <DialogTitle>{service ? t("services.form.editTitle") : t("services.form.addTitle")}</DialogTitle>
        </DialogHeader>
        <ServiceForm service={service} onClose={onClose} onSubmit={onSubmit} />
      </DialogContent>
    </Dialog>
  );
}
