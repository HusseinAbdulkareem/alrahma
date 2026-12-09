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
import { Checkbox } from "@/components/ui/checkbox";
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
  resultKinds,
  validateService,
} from "@/pages/admin/services/schema";

const emptyForm = {
  name: "",
  category: "",
  price: "",
  currency: "IQD",
  isActive: true,
  resultKind: "file",
  resultUnit: "",
  resultMin: "",
  resultMax: "",
};

function ServiceForm({ service, pending, usdRateMissing, usdRate, onClose, onSubmit }) {
  const { t } = useTranslation("admin");
  const [form, setForm] = useState(
    service
      ? {
          ...service,
          price: String(service.price),
          resultKind: service.resultKind ?? "file",
          resultUnit: service.resultUnit ?? "",
          resultMin: String(service.resultMin ?? ""),
          resultMax: String(service.resultMax ?? ""),
        }
      : emptyForm,
  );
  const [errors, setErrors] = useState({});

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  // عند تبديل العملة يُحوَّل السعر المكتوب بسعر الدولار من الإعدادات حتى لا يبقى الرقم نفسه بعملة أخرى
  const changeCurrency = (currency) => {
    const price = Number(form.price);
    if (!usdRate || !price || currency === form.currency) {
      setField("currency", currency);
      return;
    }
    const converted = currency === "USD"
      ? Math.max(1, Math.round(price / usdRate))
      : price * usdRate;
    setForm((prev) => ({ ...prev, currency, price: String(converted) }));
    setErrors((prev) => ({ ...prev, currency: undefined, price: undefined }));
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
            value={form.price}
            onValueChange={(value) => setField("price", value)}
          />
        </FormField>
        <FormField label={t("services.form.currency")} htmlFor="currency" error={errors.currency}>
          <Select
            value={form.currency}
            onValueChange={changeCurrency}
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
      {form.currency === "USD" && usdRate > 0 && Number(form.price) > 0 && (
        <p className="text-sm text-muted-foreground">
          {t("services.form.usdEquals", {
            iqd: (Number(form.price) * usdRate).toLocaleString("en-US"),
            rate: usdRate.toLocaleString("en-US"),
          })}
        </p>
      )}
      {form.currency === "USD" && usdRateMissing && (
        <p className="text-sm text-warning">{t("services.form.noUsdRate")}</p>
      )}

      {(form.category === "analysis" || form.category === "xray") && (
        <FormField label={t("services.form.resultKind")} htmlFor="resultKind">
          <Select
            value={form.resultKind}
            onValueChange={(value) => setField("resultKind", value)}
          >
            <SelectTrigger id="resultKind">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {resultKinds.map((k) => (
                <SelectItem key={k.value} value={k.value}>
                  {k.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
      )}

      {form.category !== "procedure" && form.resultKind === "number" && (
        <div className="grid grid-cols-3 gap-3">
          <FormField label={t("services.form.unit")} htmlFor="resultUnit" error={errors.resultUnit}>
            <Input
              id="resultUnit"
              dir="ltr"
              className="text-start"
              placeholder="mg/dL"
              value={form.resultUnit}
              onChange={(e) => setField("resultUnit", e.target.value)}
            />
          </FormField>
          <FormField label={t("services.form.min")} htmlFor="resultMin" error={errors.resultMin}>
            <NumberInput
              id="resultMin"
              decimal
              value={form.resultMin}
              onValueChange={(value) => setField("resultMin", value)}
            />
          </FormField>
          <FormField label={t("services.form.max")} htmlFor="resultMax" error={errors.resultMax}>
            <NumberInput
              id="resultMax"
              decimal
              value={form.resultMax}
              onValueChange={(value) => setField("resultMax", value)}
            />
          </FormField>
        </div>
      )}

      <Label className="flex cursor-pointer items-center gap-2">
        <Checkbox
          checked={form.isActive}
          onCheckedChange={(checked) => setField("isActive", checked === true)}
        />
        {t("services.form.active")}
      </Label>

      <DialogFooter className="gap-2 sm:space-x-0">
        <Button type="submit" disabled={pending}>{t("services.form.save")}</Button>
        <Button type="button" variant="outline" onClick={onClose}>
          {t("services.form.cancel")}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function ServiceFormModal({ open, service, pending, usdRateMissing, usdRate, onClose, onSubmit }) {
  const { t } = useTranslation("admin");
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader className="text-start sm:text-start">
          <DialogTitle>{service ? t("services.form.editTitle") : t("services.form.addTitle")}</DialogTitle>
        </DialogHeader>
        <ServiceForm
          service={service}
          pending={pending}
          usdRateMissing={usdRateMissing}
          usdRate={usdRate}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      </DialogContent>
    </Dialog>
  );
}
