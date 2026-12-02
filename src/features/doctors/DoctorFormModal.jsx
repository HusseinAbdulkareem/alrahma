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
import { Label } from "@/components/ui/label";
import FormField from "@/components/shared/FormField";
import { validateDoctor } from "@/pages/doctors/schema";

const emptyForm = {
  name: "",
  specialty: "",
  phone: "",
  branchIds: [],
  consultationShare: "",
  servicesShare: "",
  isActive: true,
};

function DoctorForm({ doctor, branches, onClose, onSubmit }) {
  const [form, setForm] = useState(
    doctor
      ? {
          ...doctor,
          consultationShare: String(doctor.consultationShare),
          servicesShare: String(doctor.servicesShare),
        }
      : emptyForm,
  );
  const [errors, setErrors] = useState({});

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const toggleBranch = (id) =>
    setField(
      "branchIds",
      form.branchIds.includes(id)
        ? form.branchIds.filter((b) => b !== id)
        : [...form.branchIds, id],
    );

  const handleSubmit = (e) => {
    e.preventDefault();
    const { data, errors } = validateDoctor(form);
    if (data) onSubmit(data);
    else setErrors(errors);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label="اسم الطبيب" htmlFor="name" error={errors.name}>
        <Input
          id="name"
          value={form.name}
          onChange={(e) => setField("name", e.target.value)}
        />
      </FormField>

      <div className="grid grid-cols-2 gap-3">
        <FormField label="الاختصاص" htmlFor="specialty" error={errors.specialty}>
          <Input
            id="specialty"
            value={form.specialty}
            onChange={(e) => setField("specialty", e.target.value)}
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
      </div>

      <FormField label="الفروع" error={errors.branchIds}>
        <div className="flex flex-wrap gap-4 pt-1">
          {branches.map((branch) => (
            <label
              key={branch.id}
              className="flex cursor-pointer items-center gap-2 text-sm"
            >
              <input
                type="checkbox"
                className="h-4 w-4 accent-primary"
                checked={form.branchIds.includes(branch.id)}
                onChange={() => toggleBranch(branch.id)}
              />
              {branch.name}
            </label>
          ))}
        </div>
      </FormField>

      <div className="grid grid-cols-2 gap-3">
        <FormField
          label="نسبة المجمع من الكشفية %"
          htmlFor="consultationShare"
          error={errors.consultationShare}
        >
          <Input
            id="consultationShare"
            inputMode="decimal"
            value={form.consultationShare}
            onChange={(e) => setField("consultationShare", e.target.value)}
          />
        </FormField>
        <FormField
          label="نسبة المجمع من الخدمات %"
          htmlFor="servicesShare"
          error={errors.servicesShare}
        >
          <Input
            id="servicesShare"
            inputMode="decimal"
            value={form.servicesShare}
            onChange={(e) => setField("servicesShare", e.target.value)}
          />
        </FormField>
      </div>

      <Label className="flex cursor-pointer items-center gap-2">
        <input
          type="checkbox"
          className="h-4 w-4 accent-primary"
          checked={form.isActive}
          onChange={(e) => setField("isActive", e.target.checked)}
        />
        الطبيب فعّال (يظهر للحجز)
      </Label>

      <DialogFooter className="gap-2 sm:space-x-0">
        <Button type="submit">حفظ</Button>
        <Button type="button" variant="outline" onClick={onClose}>
          إلغاء
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function DoctorFormModal({
  open,
  doctor,
  branches,
  onClose,
  onSubmit,
}) {
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-xl">
        <DialogHeader className="text-right sm:text-right">
          <DialogTitle>{doctor ? "تعديل طبيب" : "إضافة طبيب"}</DialogTitle>
          <DialogDescription>
            نسبة المجمع هي النسبة اللي ياخذها المجمع من كل كشفية أو خدمة.
          </DialogDescription>
        </DialogHeader>
        <DoctorForm
          doctor={doctor}
          branches={branches}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      </DialogContent>
    </Dialog>
  );
}
