import { useTranslation } from "react-i18next";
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
import { formatDateTime } from "@/lib/utils";
import {
  FILE_ACCEPT,
  MAX_FILE_MB,
  validateResult,
} from "@/pages/lab/requests/schema";

function ResultForm({ request, pending, onClose, onSubmit }) {
  const { t } = useTranslation("lab");
  const isEdit = request.status !== "pending";
  const { kind, unit } = request.test;
  const [form, setForm] = useState({
    value: request.result?.value ?? "",
    // تعديل نتيجة ملف يعني رفع ملف جديد
    fileName: "",
    file: null,
    reason: "",
  });
  const [errors, setErrors] = useState({});

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const pickFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setForm((prev) => ({ ...prev, fileName: "", file: null }));
      setErrors((prev) => ({ ...prev, fileName: t("requests.resultForm.fileTooBig", { mb: MAX_FILE_MB }) }));
      return;
    }
    setForm((prev) => ({ ...prev, fileName: file.name, file }));
    setErrors((prev) => ({ ...prev, fileName: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { data, errors } = validateResult(form, { kind, isEdit });
    if (data) onSubmit({ ...data, file: form.file });
    else setErrors(errors);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {kind === "number" ? (
        <FormField label={t("requests.resultForm.value", { unit })} htmlFor="value" error={errors.value}>
          <NumberInput
            id="value"
            decimal
            value={form.value}
            onValueChange={(v) => setField("value", v)}
          />
        </FormField>
      ) : (
        <FormField label={t("requests.resultForm.file")} htmlFor="file" error={errors.fileName}>
          <Input id="file" type="file" accept={FILE_ACCEPT} onChange={pickFile} />
          {form.fileName && (
            <p className="text-xs text-muted-foreground">{t("requests.resultForm.chosenFile", { name: form.fileName })}</p>
          )}
        </FormField>
      )}

      {isEdit && (
        <FormField label={t("requests.resultForm.reason")} htmlFor="reason" error={errors.reason}>
          <Input
            id="reason"
            placeholder={t("requests.resultForm.reasonExample")}
            value={form.reason}
            onChange={(e) => setField("reason", e.target.value)}
          />
        </FormField>
      )}

      {request.history.length > 0 && (
        <div className="space-y-1 rounded-md border bg-muted/40 p-3 text-sm">
          <div className="font-semibold">{t("requests.resultForm.history")}</div>
          {request.history.map((h) => (
            <div key={h.at + h.previous} className="text-xs text-muted-foreground">
              {t("requests.resultForm.was")} <span dir="ltr">{h.previous}</span> · {h.by} · {formatDateTime(h.at)}
              {h.reason ? ` · ${h.reason}` : ""}
            </div>
          ))}
        </div>
      )}

      <DialogFooter className="gap-2 sm:space-x-0">
        <Button type="submit" disabled={pending}>{isEdit ? t("requests.resultForm.saveEdit") : t("requests.resultForm.save")}</Button>
        <Button type="button" variant="outline" onClick={onClose}>
          {t("requests.resultForm.cancel")}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function ResultModal({ target, pending, onClose, onSubmit }) {
  const { t } = useTranslation("lab");
  const isEdit = target ? target.status !== "pending" : false;

  return (
    <Dialog open={!!target} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-start sm:text-start">
          <DialogTitle>{isEdit ? t("requests.resultForm.editTitle") : t("requests.resultForm.enterTitle")}</DialogTitle>
          <DialogDescription>
            {target ? `${target.test.name} · ${target.patient}` : ""}
            {isEdit
              ? t("requests.resultForm.editNote")
              : t("requests.resultForm.enterNote")}
          </DialogDescription>
        </DialogHeader>
        {target && <ResultForm request={target} pending={pending} onClose={onClose} onSubmit={onSubmit} />}
      </DialogContent>
    </Dialog>
  );
}
