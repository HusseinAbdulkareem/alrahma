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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import FormField from "@/components/shared/FormField";
import { roles, validateStaff } from "@/pages/admin/staff/schema";

const emptyForm = {
  name: "",
  phone: "",
  role: "",
  password: "",
  isActive: true,
};

function StaffForm({ member, onClose, onSubmit }) {
  const isEdit = !!member;
  const [form, setForm] = useState(
    member ? { ...member, password: "" } : emptyForm,
  );
  const [errors, setErrors] = useState({});

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { data, errors } = validateStaff(form, isEdit);
    if (data) onSubmit(data);
    else setErrors(errors);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label="اسم الموظف" htmlFor="name" error={errors.name}>
        <Input
          id="name"
          value={form.name}
          onChange={(e) => setField("name", e.target.value)}
        />
      </FormField>

      <div className="grid grid-cols-2 gap-3">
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
        <FormField label="الدور" htmlFor="role" error={errors.role}>
          <Select value={form.role} onValueChange={(v) => setField("role", v)}>
            <SelectTrigger id="role" dir="rtl">
              <SelectValue placeholder="اختر الدور" />
            </SelectTrigger>
            <SelectContent dir="rtl">
              {roles.map((r) => (
                <SelectItem key={r.value} value={r.value}>
                  {r.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
      </div>

      <FormField
        label={isEdit ? "كلمة مرور جديدة (اختياري)" : "كلمة المرور"}
        htmlFor="password"
        error={errors.password}
      >
        <Input
          id="password"
          type="password"
          dir="ltr"
          className="text-right"
          autoComplete="new-password"
          placeholder={isEdit ? "اتركها فارغة بدون تغيير" : ""}
          value={form.password}
          onChange={(e) => setField("password", e.target.value)}
        />
      </FormField>

      <Label className="flex cursor-pointer items-center gap-2">
        <input
          type="checkbox"
          className="h-4 w-4 accent-primary"
          checked={form.isActive}
          onChange={(e) => setField("isActive", e.target.checked)}
        />
        الحساب فعّال (يقدر يسجل الدخول)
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

export default function StaffFormModal({ open, member, onClose, onSubmit }) {
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader className="text-right sm:text-right">
          <DialogTitle>{member ? "تعديل موظف" : "إضافة موظف"}</DialogTitle>
          <DialogDescription>
            صلاحيات الحساب تتحدد حسب الدور اللي تختاره.
          </DialogDescription>
        </DialogHeader>
        <StaffForm member={member} onClose={onClose} onSubmit={onSubmit} />
      </DialogContent>
    </Dialog>
  );
}
