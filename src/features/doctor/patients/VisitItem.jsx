import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import FormField from "@/components/shared/FormField";
import { useAction } from "@/lib/query";
import { formatDate, formatDateTime } from "@/lib/utils";
import { validateVisit } from "@/pages/doctor/queue/schema";

// تصحيح الطبيب لكشفه: السبب إلزامي، والقديم يبقى ظاهراً في السجل
function CorrectionForm({ visit, onClose }) {
  const { t } = useTranslation("doctor");
  const [form, setForm] = useState({
    complaint: visit.complaint ?? "",
    diagnosis: visit.diagnosis,
    notes: visit.notes ?? "",
    reason: "",
  });
  const [errors, setErrors] = useState({});
  const { run, pending } = useAction();

  const field = (name) => ({
    id: `${name}-${visit.id}`,
    value: form[name],
    onChange: (e) => {
      setForm((prev) => ({ ...prev, [name]: e.target.value }));
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    },
  });

  const submit = (e) => {
    e.preventDefault();
    const { data, errors } = validateVisit(form);
    if (data) run({ method: "put", url: `doctor/visits/${visit.id}`, body: data, done: onClose });
    else setErrors(errors);
  };

  return (
    <form onSubmit={submit} className="mt-2 space-y-3 rounded-md bg-muted/40 p-3">
      <FormField label={t("consult.complaint")} htmlFor={`complaint-${visit.id}`}>
        <Input {...field("complaint")} />
      </FormField>
      <FormField label={t("consult.diagnosis")} htmlFor={`diagnosis-${visit.id}`} error={errors.diagnosis}>
        <Textarea maxLength={255} {...field("diagnosis")} />
      </FormField>
      <FormField label={t("consult.notes")} htmlFor={`notes-${visit.id}`}>
        <Input {...field("notes")} />
      </FormField>
      <FormField label={t("patients.file.reason")} htmlFor={`reason-${visit.id}`} error={errors.reason}>
        <Input maxLength={255} {...field("reason")} />
      </FormField>
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={pending}>{t("patients.file.save")}</Button>
        <Button type="button" size="sm" variant="outline" onClick={onClose}>{t("patients.file.cancel")}</Button>
      </div>
    </form>
  );
}

export default function VisitItem({ visit }) {
  const { t } = useTranslation("doctor");
  const [editing, setEditing] = useState(false);

  return (
    <li className="px-3 py-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="whitespace-nowrap text-xs text-muted-foreground">{formatDate(visit.date)}</span>
        <span className="font-semibold">{visit.diagnosis}</span>
        <span className="text-xs text-muted-foreground">· {visit.doctor}</span>
        {visit.mine && !editing && (
          <Button size="sm" variant="ghost" className="ms-auto h-7" onClick={() => setEditing(true)}>
            <Pencil className="h-3.5 w-3.5 me-1" />
            {t("patients.file.correct")}
          </Button>
        )}
      </div>
      {visit.complaint && (
        <div className="text-xs text-muted-foreground">{t("consult.complaint")}: {visit.complaint}</div>
      )}
      {visit.notes && <div className="text-xs text-muted-foreground">{visit.notes}</div>}
      {visit.history.map((change) => (
        <div key={change.at + change.reason} className="mt-1 text-xs text-warning">
          {t("patients.file.corrected", {
            by: change.by,
            at: formatDateTime(change.at),
            reason: change.reason,
            previous: change.previous.diagnosis,
          })}
        </div>
      ))}
      {editing && <CorrectionForm visit={visit} onClose={() => setEditing(false)} />}
    </li>
  );
}
