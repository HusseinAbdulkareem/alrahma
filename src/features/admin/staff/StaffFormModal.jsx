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
import { Checkbox } from "@/components/ui/checkbox";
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

function StaffForm({ member, pending, onClose, onSubmit }) {
  const { t } = useTranslation("admin");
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
      <FormField label={t("staff.form.name")} htmlFor="name" error={errors.name}>
        <Input
          id="name"
          value={form.name}
          onChange={(e) => setField("name", e.target.value)}
        />
      </FormField>

      <div className="grid grid-cols-2 gap-3">
        <FormField label={t("staff.form.phone")} htmlFor="phone" error={errors.phone}>
          <Input
            id="phone"
            dir="ltr"
            className="text-start"
            placeholder="07701234567"
            value={form.phone}
            onChange={(e) => setField("phone", e.target.value)}
          />
        </FormField>
        <FormField label={t("staff.form.role")} htmlFor="role" error={errors.role}>
          <Select value={form.role} onValueChange={(v) => setField("role", v)}>
            <SelectTrigger id="role">
              <SelectValue placeholder={t("staff.form.pickRole")} />
            </SelectTrigger>
            <SelectContent>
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
        label={isEdit ? t("staff.form.newPassword") : t("staff.form.password")}
        htmlFor="password"
        error={errors.password}
      >
        <Input
          id="password"
          type="password"
          dir="ltr"
          className="text-start"
          autoComplete="new-password"
          placeholder={isEdit ? t("staff.form.keepPassword") : ""}
          value={form.password}
          onChange={(e) => setField("password", e.target.value)}
        />
      </FormField>

      <Label className="flex cursor-pointer items-center gap-2">
        <Checkbox
          checked={form.isActive}
          onCheckedChange={(checked) => setField("isActive", checked === true)}
        />
        {t("staff.form.active")}
      </Label>

      <DialogFooter className="gap-2 sm:space-x-0">
        <Button type="submit" disabled={pending}>{t("staff.form.save")}</Button>
        <Button type="button" variant="outline" onClick={onClose}>
          {t("staff.form.cancel")}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function StaffFormModal({ open, member, pending, onClose, onSubmit }) {
  const { t } = useTranslation("admin");
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader className="text-start sm:text-start">
          <DialogTitle>{member ? t("staff.form.editTitle") : t("staff.form.addTitle")}</DialogTitle>
          <DialogDescription>
            {t("staff.form.hint")}
          </DialogDescription>
        </DialogHeader>
        <StaffForm member={member} pending={pending} onClose={onClose} onSubmit={onSubmit} />
      </DialogContent>
    </Dialog>
  );
}
