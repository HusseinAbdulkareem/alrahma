import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pencil, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import DrugRows from "@/features/doctor/shared/DrugRows";
import { useAction } from "@/lib/query";
import { formatDateTime } from "@/lib/utils";
import { emptyItem, validatePrescription } from "@/pages/doctor/queue/schema";
import { statuses } from "@/pages/pharmacy/prescriptions/schema";

function EditForm({ prescription, onClose }) {
  const { t } = useTranslation("doctor");
  const [items, setItems] = useState(() =>
    prescription.items.map((i) => ({ ...emptyItem(), medicineId: i.medicineId ?? null, name: i.name, dose: i.dose ?? "", qty: String(i.qty) })),
  );
  const [errors, setErrors] = useState({});
  const { run, pending } = useAction();

  const submit = (e) => {
    e.preventDefault();
    const { data, errors } = validatePrescription(items);
    if (data) run({ method: "put", url: `doctor/prescriptions/${prescription.id}`, body: data, done: onClose });
    else setErrors(errors);
  };

  return (
    <form onSubmit={submit} className="space-y-2 p-3">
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
        <Button type="submit" size="sm" disabled={pending}>{t("patients.file.save")}</Button>
        <Button type="button" size="sm" variant="outline" onClick={onClose}>{t("patients.file.cancel")}</Button>
      </div>
    </form>
  );
}

export default function PrescriptionItem({ prescription }) {
  const { t } = useTranslation("doctor");
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const { run } = useAction();
  const ready = prescription.status === "ready";

  return (
    <li className="rounded-md border text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/40 px-3 py-2">
        <span className="text-xs text-muted-foreground">
          {t("patients.file.prescriptionNo", { id: prescription.id })} · {formatDateTime(prescription.issuedAt)} · {prescription.doctor}
        </span>
        <div className="flex items-center gap-1">
          <Badge className={ready ? "bg-muted text-muted-foreground" : statuses[prescription.status].className}>
            {ready ? t("patients.file.notDispensed") : statuses[prescription.status].label}
          </Badge>
          {prescription.canEdit && !editing && (
            <>
              <Button size="sm" variant="ghost" className="h-7" onClick={() => setEditing(true)}>
                <Pencil className="h-3.5 w-3.5 me-1" />
                {t("patients.file.edit")}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 text-destructive hover:text-destructive"
                onClick={() => setConfirming(true)}
              >
                <X className="h-3.5 w-3.5 me-1" />
                {t("patients.file.cancelPrescription")}
              </Button>
            </>
          )}
        </div>
      </div>
      {editing ? (
        <EditForm prescription={prescription} onClose={() => setEditing(false)} />
      ) : (
        <ul className="divide-y">
          {prescription.items.map((item, index) => (
            <li key={index} className="flex flex-wrap justify-between gap-x-3 px-3 py-2">
              <span className="font-semibold">{item.name}</span>
              <span className="text-muted-foreground">
                {[
                  item.dose,
                  t("patients.file.qty", { qty: item.qty }),
                  (prescription.status === "dispensed" || prescription.status === "partial") && t("patients.file.dispensedQty", { qty: item.dispensedQty }),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={confirming}
        title={t("patients.file.cancelPrescription")}
        description={t("patients.file.cancelPrescriptionDesc", { id: prescription.id })}
        confirmLabel={t("patients.file.cancelPrescription")}
        onConfirm={() => {
          run({ method: "delete", url: `doctor/prescriptions/${prescription.id}` });
          setConfirming(false);
        }}
        onCancel={() => setConfirming(false)}
      />
    </li>
  );
}
