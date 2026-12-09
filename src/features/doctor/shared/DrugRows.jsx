import { useTranslation } from "react-i18next";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import MedicineSelect from "@/features/doctor/shared/MedicineSelect";
import NumberInput from "@/components/shared/NumberInput";
import { emptyItem } from "@/pages/doctor/queue/schema";

// صفوف الأدوية: تُستعمل في نافذة الكشف وفي تعديل الوصفة
export default function DrugRows({ items, errors, onChange }) {
  const { t } = useTranslation("doctor");

  const setItem = (key, name, value) =>
    onChange(items.map((i) => (i.key === key ? { ...i, [name]: value } : i)));
  const removeItem = (key) =>
    onChange(items.length > 1 ? items.filter((i) => i.key !== key) : [emptyItem()]);
  const error = (index, field) =>
    errors[`items.${index}.${field}`] && (
      <p className="text-xs text-destructive">{errors[`items.${index}.${field}`]}</p>
    );

  return (
    <>
      <div className="hidden gap-2 px-0.5 text-xs text-muted-foreground sm:grid sm:grid-cols-[2fr_2fr_6rem_2.25rem]">
        <span>{t("consult.drugName")}</span>
        <span>{t("consult.dose")}</span>
        <span>{t("consult.qty")}</span>
        <span />
      </div>
      {items.map((item, index) => (
        <div
          key={item.key}
          className="grid grid-cols-[1fr_2.25rem] items-start gap-2 sm:grid-cols-[2fr_2fr_6rem_2.25rem]"
        >
          <div className="space-y-1">
            <MedicineSelect
              value={item.medicineId}
              name={item.name}
              invalid={!!errors[`items.${index}.medicineId`]}
              taken={items.map((i) => i.medicineId).filter(Boolean)}
              onPick={(m) => onChange(items.map((i) => (i.key === item.key ? { ...i, medicineId: m.id, name: m.name } : i)))}
            />
            {error(index, "medicineId")}
          </div>
          {/* يظهر زر الحذف إذا كان هناك أكثر من دواء، وإلا يبقى مكانه فارغاً حتى لا يختل الصف */}
          {items.length > 1 ? (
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
            maxLength={150}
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
            {error(index, "qty")}
          </div>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={() => onChange([...items, emptyItem()])}>
        <Plus className="h-4 w-4 me-1" />
        {t("consult.addDrug")}
      </Button>
    </>
  );
}
