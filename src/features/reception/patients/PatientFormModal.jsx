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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { today } from "@/lib/utils";
import DatePicker from "@/components/shared/DatePicker";
import FormField from "@/components/shared/FormField";
import { genders, validatePatient } from "@/pages/reception/patients/schema";

const emptyForm = { name: "", phone: "", gender: "", birthDate: "" };

function PatientForm({ patient, pending, onClose, onSubmit }) {
  const { t } = useTranslation("reception");
  const [form, setForm] = useState(patient ?? emptyForm);
  const [errors, setErrors] = useState({});

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { data, errors } = validatePatient(form);
    if (data) onSubmit(data);
    else setErrors(errors);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label={t("patients.form.name")} htmlFor="name" error={errors.name}>
        <Input
          id="name"
          value={form.name}
          onChange={(e) => setField("name", e.target.value)}
        />
      </FormField>

      <FormField label={t("patients.form.phone")} htmlFor="phone" error={errors.phone}>
        <Input
          id="phone"
          dir="ltr"
          className="text-start"
          placeholder="07701234567"
          value={form.phone}
          onChange={(e) => setField("phone", e.target.value)}
        />
      </FormField>

      <div className="grid grid-cols-2 gap-3">
        <FormField label={t("patients.form.gender")} htmlFor="gender" error={errors.gender}>
          <Select
            value={form.gender}
            onValueChange={(v) => setField("gender", v)}
          >
            <SelectTrigger id="gender">
              <SelectValue placeholder={t("patients.form.pick")} />
            </SelectTrigger>
            <SelectContent>
              {genders.map((g) => (
                <SelectItem key={g.value} value={g.value}>
                  {g.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
        <FormField
          label={t("patients.form.birth")}
          htmlFor="birthDate"
          error={errors.birthDate}
        >
          <DatePicker
            id="birthDate"
            yearPicker
            max={today()}
            value={form.birthDate}
            onChange={(value) => setField("birthDate", value)}
          />
        </FormField>
      </div>

      <DialogFooter className="gap-2 sm:space-x-0">
        <Button type="submit" disabled={pending}>{t("patients.form.save")}</Button>
        <Button type="button" variant="outline" onClick={onClose}>
          {t("patients.form.cancel")}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function PatientFormModal({
  open,
  patient,
  pending,
  onClose,
  onSubmit,
}) {
  const { t } = useTranslation("reception");
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-start sm:text-start">
          <DialogTitle>{patient ? t("patients.form.editTitle") : t("patients.form.addTitle")}</DialogTitle>
          <DialogDescription>
            {t("patients.form.description")}
          </DialogDescription>
        </DialogHeader>
        <PatientForm
          patient={patient}
          pending={pending}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      </DialogContent>
    </Dialog>
  );
}
