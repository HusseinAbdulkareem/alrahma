import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import FormField from "@/components/shared/FormField";
import { validateBranch } from "@/pages/admin/branches/schema";

const emptyForm = { name: "", address: "", phone: "", isActive: true };

function BranchForm({ branch, onClose, onSubmit }) {
  const [form, setForm] = useState(branch ?? emptyForm);
  const [errors, setErrors] = useState({});

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { data, errors } = validateBranch(form);
    if (data) onSubmit(data);
    else setErrors(errors);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label="اسم الفرع" htmlFor="name" error={errors.name}>
        <Input
          id="name"
          value={form.name}
          onChange={(e) => setField("name", e.target.value)}
        />
      </FormField>

      <FormField label="العنوان" htmlFor="address" error={errors.address}>
        <Input
          id="address"
          value={form.address}
          onChange={(e) => setField("address", e.target.value)}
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

      <Label className="flex cursor-pointer items-center gap-2">
        <input
          type="checkbox"
          className="h-4 w-4 accent-primary"
          checked={form.isActive}
          onChange={(e) => setField("isActive", e.target.checked)}
        />
        الفرع فعّال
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

export default function BranchFormModal({ open, branch, onClose, onSubmit }) {
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader className="text-right sm:text-right">
          <DialogTitle>{branch ? "تعديل فرع" : "إضافة فرع"}</DialogTitle>
        </DialogHeader>
        <BranchForm branch={branch} onClose={onClose} onSubmit={onSubmit} />
      </DialogContent>
    </Dialog>
  );
}
