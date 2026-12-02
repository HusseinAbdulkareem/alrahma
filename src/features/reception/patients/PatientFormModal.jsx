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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import FormField from "@/components/shared/FormField";
import { genders, validatePatient } from "@/pages/reception/patients/schema";

const emptyForm = { name: "", phone: "", gender: "", birthDate: "" };

function PatientForm({ patient, others, onClose, onSubmit }) {
  const [form, setForm] = useState(patient ?? emptyForm);
  const [errors, setErrors] = useState({});

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { data, errors } = validatePatient(form, others);
    if (data) onSubmit(data);
    else setErrors(errors);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label="اسم المريض" htmlFor="name" error={errors.name}>
        <Input
          id="name"
          value={form.name}
          onChange={(e) => setField("name", e.target.value)}
        />
      </FormField>

      <FormField label="رقم الموبايل" htmlFor="phone" error={errors.phone}>
        <Input
          id="phone"
          dir="ltr"
          className="text-right"
          placeholder="07701234567"
          value={form.phone}
          onChange={(e) => setField("phone", e.target.value)}
        />
      </FormField>

      <div className="grid grid-cols-2 gap-3">
        <FormField label="الجنس" htmlFor="gender" error={errors.gender}>
          <Select
            value={form.gender}
            onValueChange={(v) => setField("gender", v)}
          >
            <SelectTrigger id="gender" dir="rtl">
              <SelectValue placeholder="اختر" />
            </SelectTrigger>
            <SelectContent dir="rtl">
              {genders.map((g) => (
                <SelectItem key={g.value} value={g.value}>
                  {g.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
        <FormField
          label="تاريخ الميلاد"
          htmlFor="birthDate"
          error={errors.birthDate}
        >
          <Input
            id="birthDate"
            type="date"
            dir="ltr"
            className="text-right"
            value={form.birthDate}
            onChange={(e) => setField("birthDate", e.target.value)}
          />
        </FormField>
      </div>

      <DialogFooter className="gap-2 sm:space-x-0">
        <Button type="submit">حفظ</Button>
        <Button type="button" variant="outline" onClick={onClose}>
          إلغاء
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function PatientFormModal({
  open,
  patient,
  others,
  onClose,
  onSubmit,
}) {
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-right sm:text-right">
          <DialogTitle>{patient ? "تعديل مريض" : "تسجيل مريض"}</DialogTitle>
          <DialogDescription>
            لكل شخص ملف واحد فقط. أفراد العائلة ممكن يشتركون بنفس رقم الموبايل.
          </DialogDescription>
        </DialogHeader>
        <PatientForm
          patient={patient}
          others={others}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      </DialogContent>
    </Dialog>
  );
}
