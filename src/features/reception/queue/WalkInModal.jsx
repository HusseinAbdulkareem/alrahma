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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import FormField from "@/components/shared/FormField";
import { validateWalkIn } from "@/pages/reception/queue/schema";

const emptyForm = { patientId: "", doctorId: "", isEmergency: false };

function WalkInForm({ patients, doctors, onClose, onSubmit }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { data, errors } = validateWalkIn(form);
    if (data) onSubmit(data);
    else setErrors(errors);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label="المريض" htmlFor="patientId" error={errors.patientId}>
        <Select
          value={form.patientId}
          onValueChange={(v) => setField("patientId", v)}
        >
          <SelectTrigger id="patientId" dir="rtl">
            <SelectValue placeholder="اختر المريض" />
          </SelectTrigger>
          <SelectContent dir="rtl">
            {patients.map((p) => (
              <SelectItem key={p.id} value={String(p.id)}>
                {p.name} — {p.phone}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <FormField label="الطبيب" htmlFor="doctorId" error={errors.doctorId}>
        <Select
          value={form.doctorId}
          onValueChange={(v) => setField("doctorId", v)}
        >
          <SelectTrigger id="doctorId" dir="rtl">
            <SelectValue placeholder="اختر الطبيب" />
          </SelectTrigger>
          <SelectContent dir="rtl">
            {doctors.map((d) => (
              <SelectItem key={d.id} value={String(d.id)}>
                {d.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <Label className="flex cursor-pointer items-center gap-2">
        <input
          type="checkbox"
          className="h-4 w-4 accent-primary"
          checked={form.isEmergency}
          onChange={(e) => setField("isEmergency", e.target.checked)}
        />
        حالة طارئة (تدخل أول الطابور)
      </Label>

      <DialogFooter className="gap-2 sm:space-x-0">
        <Button type="submit">إضافة للطابور</Button>
        <Button type="button" variant="outline" onClick={onClose}>
          إلغاء
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function WalkInModal({
  open,
  patients,
  doctors,
  onClose,
  onSubmit,
}) {
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-right sm:text-right">
          <DialogTitle>مراجع بدون موعد</DialogTitle>
          <DialogDescription>
            يدخل الطابور بعد أصحاب المواعيد، إلا إذا كانت حالة طارئة. المريض
            الجديد سجّله أول من صفحة المرضى.
          </DialogDescription>
        </DialogHeader>
        <WalkInForm
          patients={patients}
          doctors={doctors}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      </DialogContent>
    </Dialog>
  );
}
