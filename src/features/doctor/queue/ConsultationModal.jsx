import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FlaskConical, History, Pill, Plus, Stethoscope, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import FormField from "@/components/shared/FormField";
import NumberInput from "@/components/shared/NumberInput";
import { formatDate } from "@/lib/utils";
import {
  emptyConsultation,
  emptyItem,
  validateConsultation,
} from "@/pages/doctor/queue/schema";

// بطاقة قسم: عنوان بأيقونة ومحتوى
function Section({ icon, title, children }) {
  const Icon = icon;
  return (
    <section className="space-y-3 rounded-lg border bg-card p-4">
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        <Icon className="h-4 w-4 text-primary" />
        {title}
      </h3>
      {children}
    </section>
  );
}

function ConsultationForm({ history, tests, onClose, onSubmit }) {
  const { t } = useTranslation("doctor");
  const [form, setForm] = useState(emptyConsultation);
  const [errors, setErrors] = useState({});

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };
  const setItem = (key, name, value) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((i) => (i.key === key ? { ...i, [name]: value } : i)),
    }));
    setErrors({});
  };
  const addItem = () =>
    setForm((prev) => ({ ...prev, items: [...prev.items, emptyItem()] }));
  const removeItem = (key) =>
    setForm((prev) => ({
      ...prev,
      items:
        prev.items.length > 1
          ? prev.items.filter((i) => i.key !== key)
          : [emptyItem()],
    }));

  const addTest = (key) =>
    setForm((prev) =>
      prev.testKeys.includes(key)
        ? prev
        : { ...prev, testKeys: [...prev.testKeys, key] },
    );
  const removeTest = (key) =>
    setForm((prev) => ({
      ...prev,
      testKeys: prev.testKeys.filter((k) => k !== key),
    }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const { data, errors } = validateConsultation(form);
    if (data) onSubmit(data);
    else setErrors(errors);
  };

  // الأحجام بـ style مباشر: الجسم يسكرول والأزرار تبقى ثابتة تحت
  return (
    <form
      onSubmit={handleSubmit}
      style={{ display: "flex", flexDirection: "column", minHeight: 0, flex: 1 }}
    >
      <div
        className="space-y-4 px-6 py-4"
        style={{ flex: 1, minHeight: 0, overflowY: "auto" }}
      >
        <Section icon={History} title={t("consult.history")}>
          {history.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("consult.noHistory")}</p>
          ) : (
            <ul className="divide-y rounded-md border text-sm">
              {history.map((visit) => (
                <li key={visit.id} className="px-3 py-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="whitespace-nowrap text-xs text-muted-foreground">
                      {formatDate(visit.date)}
                    </span>
                    <span className="font-semibold">{visit.diagnosis}</span>
                  </div>
                  {visit.notes && (
                    <div className="text-xs text-muted-foreground">{visit.notes}</div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section icon={Stethoscope} title={t("consult.exam")}>
          <FormField
            label={t("consult.complaint")}
            htmlFor="complaint"
            error={errors.complaint}
          >
            <Input
              id="complaint"
              value={form.complaint}
              onChange={(e) => setField("complaint", e.target.value)}
            />
          </FormField>
          <FormField
            label={t("consult.diagnosis")}
            htmlFor="diagnosis"
            error={errors.diagnosis}
          >
            <Textarea
              id="diagnosis"
              value={form.diagnosis}
              onChange={(e) => setField("diagnosis", e.target.value)}
            />
          </FormField>
          <FormField label={t("consult.notes")} htmlFor="notes" error={errors.notes}>
            <Input
              id="notes"
              value={form.notes}
              onChange={(e) => setField("notes", e.target.value)}
            />
          </FormField>
        </Section>

        <Section icon={Pill} title={t("consult.prescription")}>
          <div className="hidden gap-2 px-0.5 text-xs text-muted-foreground sm:grid sm:grid-cols-[2fr_2fr_6rem_2.25rem]">
            <span>{t("consult.drugName")}</span>
            <span>{t("consult.dose")}</span>
            <span>{t("consult.qty")}</span>
            <span />
          </div>
          {form.items.map((item, index) => (
            <div
              key={item.key}
              className="grid grid-cols-[1fr_2.25rem] items-start gap-2 sm:grid-cols-[2fr_2fr_6rem_2.25rem]"
            >
              <div className="space-y-1">
                <Input
                  aria-label={t("consult.drugName")}
                  placeholder={t("consult.drugName")}
                  value={item.name}
                  onChange={(e) => setItem(item.key, "name", e.target.value)}
                />
                {errors[`items.${index}.name`] && (
                  <p className="text-xs text-destructive">
                    {errors[`items.${index}.name`]}
                  </p>
                )}
              </div>
              {/* زر الحذف يظهر بس إذا أكثر من دواء؛ وإلا نخلي مكانه فاضي حتى ما يتبعثر الصف */}
              {form.items.length > 1 ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="order-2 h-9 w-9 sm:order-4"
                  aria-label={t("consult.removeDrug")}
                  onClick={() => removeItem(item.key)}
                >
                  <X className="h-4 w-4" />
                </Button>
              ) : (
                <span className="order-2 sm:order-4" aria-hidden="true" />
              )}
              <Input
                className="order-3 sm:order-2"
                aria-label={t("consult.dose")}
                placeholder={t("consult.dose")}
                value={item.dose}
                onChange={(e) => setItem(item.key, "dose", e.target.value)}
              />
              <div className="order-4 space-y-1 sm:order-3">
                <NumberInput
                  aria-label={t("consult.qty")}
                  placeholder={t("consult.qty")}
                  value={item.qty}
                  onValueChange={(v) => setItem(item.key, "qty", v)}
                />
                {errors[`items.${index}.qty`] && (
                  <p className="text-xs text-destructive">
                    {errors[`items.${index}.qty`]}
                  </p>
                )}
              </div>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={addItem}>
            <Plus className="h-4 w-4 me-1" />
            {t("consult.addDrug")}
          </Button>
        </Section>

        <Section icon={FlaskConical} title={t("consult.tests")}>
          <Select value="" onValueChange={addTest}>
            <SelectTrigger aria-label={t("consult.addTest")}>
              <SelectValue placeholder={t("consult.addTest")} />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(tests).map(([key, test]) => (
                <SelectItem key={key} value={key}>
                  {test.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {form.testKeys.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {form.testKeys.map((key) => (
                <li
                  key={key}
                  className="flex items-center gap-1 rounded-full bg-primary/10 py-1 ps-3 pe-1 text-sm text-primary"
                >
                  {tests[key].name}
                  <button
                    type="button"
                    aria-label={t("consult.removeTest")}
                    className="rounded-full p-1 hover:bg-primary/20"
                    onClick={() => removeTest(key)}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t bg-background px-6 py-3">
        <Button type="button" variant="outline" onClick={onClose}>
          {t("consult.later")}
        </Button>
        <Button type="submit">{t("consult.finish")}</Button>
      </div>
    </form>
  );
}

export default function ConsultationModal({ target, history, tests, onClose, onSubmit }) {
  const { t } = useTranslation("doctor");
  return (
    <Dialog open={!!target} onOpenChange={(isOpen) => !isOpen && onClose()}>
      {/* حجم النافذة بـ style مباشر: عمود (رأس / جسم يسكرول / أزرار) بارتفاع أقصى 90% من الشاشة */}
      <DialogContent
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 0,
          padding: 0,
          maxHeight: "90vh",
          maxWidth: "52rem",
          overflow: "hidden",
        }}
      >
        <DialogHeader className="border-b px-6 py-4 text-start sm:text-start">
          <DialogTitle>{t("consult.title", { patient: target?.patient ?? "" })}</DialogTitle>
          <DialogDescription>
            {target?.age != null
              ? `${t(`gender.${target.gender}`)} · ${t("queue.table.age", { age: target.age })}. `
              : ""}
            {t("consult.description")}
          </DialogDescription>
        </DialogHeader>
        {target && (
          <ConsultationForm
            key={target.id}
            history={history}
            tests={tests}
            onClose={onClose}
            onSubmit={onSubmit}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
