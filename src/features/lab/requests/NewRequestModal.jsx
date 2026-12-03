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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import FormField from "@/components/shared/FormField";
import {
  EXTERNAL_DOCTOR,
  validateNewRequest,
} from "@/pages/lab/requests/schema";

const emptyForm = { patientId: "", testKey: "", doctorId: EXTERNAL_DOCTOR };

function NewRequestForm({ patients, doctors, tests, onClose, onSubmit }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { data, errors } = validateNewRequest(form);
    if (data) onSubmit(data);
    else setErrors(errors);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label="المريض" htmlFor="patientId" error={errors.patientId}>
        <Select value={form.patientId} onValueChange={(v) => setField("patientId", v)}>
          <SelectTrigger id="patientId" dir="rtl">
            <SelectValue placeholder="اختر المريض" />
          </SelectTrigger>
          <SelectContent dir="rtl">
            {patients.map((p) => (
              <SelectItem key={p.id} value={String(p.id)}>
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <FormField label="التحليل" htmlFor="testKey" error={errors.testKey}>
        <Select value={form.testKey} onValueChange={(v) => setField("testKey", v)}>
          <SelectTrigger id="testKey" dir="rtl">
            <SelectValue placeholder="اختر التحليل" />
          </SelectTrigger>
          <SelectContent dir="rtl">
            {tests.map((t) => (
              <SelectItem key={t.key} value={t.key}>
                {t.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <FormField label="الطبيب الطالب" htmlFor="doctorId" error={errors.doctorId}>
        <Select value={form.doctorId} onValueChange={(v) => setField("doctorId", v)}>
          <SelectTrigger id="doctorId" dir="rtl">
            <SelectValue />
          </SelectTrigger>
          <SelectContent dir="rtl">
            <SelectItem value={EXTERNAL_DOCTOR}>من خارج المجمع</SelectItem>
            {doctors.map((d) => (
              <SelectItem key={d.id} value={String(d.id)}>
                {d.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <DialogFooter className="gap-2 sm:space-x-0">
        <Button type="submit">إضافة الطلب</Button>
        <Button type="button" variant="outline" onClick={onClose}>
          إلغاء
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function NewRequestModal({
  open,
  patients,
  doctors,
  tests,
  onClose,
  onSubmit,
}) {
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-right sm:text-right">
          <DialogTitle>طلب تحليل جديد</DialogTitle>
          <DialogDescription>
            للمريض اللي جاي بطلب من خارج المجمع. المريض الجديد يسجّله الاستقبال
            أول، وسعر التحليل يدفعه عند المحاسب.
          </DialogDescription>
        </DialogHeader>
        {open && (
          <NewRequestForm
            patients={patients}
            doctors={doctors}
            tests={tests}
            onClose={onClose}
            onSubmit={onSubmit}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
