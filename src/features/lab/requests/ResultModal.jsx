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

function ResultForm({ request, onClose, onSubmit }) {
  const isEdit = request.status !== "pending";
  const { kind, unit } = request.test;
  const [form, setForm] = useState({
    value: request.result?.value ?? "",
    fileName: request.result?.fileName ?? "",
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
      setField("fileName", "");
      setErrors((prev) => ({ ...prev, fileName: `الملف أكبر من ${MAX_FILE_MB}MB` }));
      return;
    }
    setField("fileName", file.name);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { data, errors } = validateResult(form, { kind, isEdit });
    if (data) onSubmit(data);
    else setErrors(errors);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {kind === "number" ? (
        <FormField label={`القيمة (${unit})`} htmlFor="value" error={errors.value}>
          <NumberInput
            id="value"
            decimal
            value={form.value}
            onValueChange={(v) => setField("value", v)}
          />
        </FormField>
      ) : (
        <FormField label="ملف النتيجة (PDF أو صورة)" htmlFor="file" error={errors.fileName}>
          <Input id="file" type="file" accept={FILE_ACCEPT} onChange={pickFile} />
          {form.fileName && (
            <p className="text-xs text-muted-foreground">الملف المختار: {form.fileName}</p>
          )}
        </FormField>
      )}

      {isEdit && (
        <FormField label="سبب التعديل" htmlFor="reason" error={errors.reason}>
          <Input
            id="reason"
            placeholder="مثال: خطأ بقراءة الجهاز"
            value={form.reason}
            onChange={(e) => setField("reason", e.target.value)}
          />
        </FormField>
      )}

      {request.history.length > 0 && (
        <div className="space-y-1 rounded-md border bg-muted/40 p-3 text-sm">
          <div className="font-semibold">التعديلات السابقة</div>
          {request.history.map((h) => (
            <div key={h.at} className="text-xs text-muted-foreground">
              كانت <span dir="ltr">{h.previous}</span> · {h.by} · {formatDateTime(h.at)}
              {h.reason ? ` · ${h.reason}` : ""}
            </div>
          ))}
        </div>
      )}

      <DialogFooter className="gap-2 sm:space-x-0">
        <Button type="submit">{isEdit ? "حفظ التعديل" : "حفظ النتيجة"}</Button>
        <Button type="button" variant="outline" onClick={onClose}>
          إلغاء
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function ResultModal({ target, onClose, onSubmit }) {
  const isEdit = target ? target.status !== "pending" : false;

  return (
    <Dialog open={!!target} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-right sm:text-right">
          <DialogTitle>{isEdit ? "تعديل النتيجة" : "إدخال النتيجة"}</DialogTitle>
          <DialogDescription>
            {target ? `${target.test.name} · ${target.patient}` : ""}
            {isEdit
              ? ". التعديل يتسجل بالسجل مع القيمة القديمة واسمك."
              : ". المريض والطبيب ما يشوفونها إلا بعد التأكيد."}
          </DialogDescription>
        </DialogHeader>
        {target && <ResultForm request={target} onClose={onClose} onSubmit={onSubmit} />}
      </DialogContent>
    </Dialog>
  );
}
