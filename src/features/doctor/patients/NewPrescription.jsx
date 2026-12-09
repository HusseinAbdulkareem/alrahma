import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import DrugRows from "@/features/doctor/shared/DrugRows";
import { useAction } from "@/lib/query";
import { emptyItem, validatePrescription } from "@/pages/doctor/queue/schema";

// وصفة جديدة من ملف المريض، دون الحاجة إلى كشف مفتوح
export default function NewPrescription({ patientId }) {
  const { t } = useTranslation("doctor");
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([emptyItem()]);
  const [errors, setErrors] = useState({});
  const { run, pending } = useAction();

  const close = () => {
    setOpen(false);
    setItems([emptyItem()]);
    setErrors({});
  };

  const submit = (e) => {
    e.preventDefault();
    const { data, errors } = validatePrescription(items);
    if (data) run({ url: `doctor/patients/${patientId}/prescriptions`, body: data, done: close });
    else setErrors(errors);
  };

  if (!open) {
    return (
      <Button type="button" size="sm" variant="outline" onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4 me-1" />
        {t("patients.file.newPrescription")}
      </Button>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-2 rounded-md border p-3">
      <div className="text-sm font-semibold">{t("patients.file.newPrescription")}</div>
      <DrugRows
        items={items}
        errors={errors}
        onChange={(next) => {
          setItems(next);
          setErrors({});
        }}
      />
      {errors.items && <p className="text-xs text-destructive">{errors.items}</p>}
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={pending}>{t("patients.file.issue")}</Button>
        <Button type="button" size="sm" variant="outline" onClick={close}>{t("patients.file.cancel")}</Button>
      </div>
    </form>
  );
}
