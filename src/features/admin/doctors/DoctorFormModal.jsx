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
import FormField from "@/components/shared/FormField";
import NumberInput from "@/components/shared/NumberInput";
import { validateDoctor } from "@/pages/admin/doctors/schema";

const emptyForm = {
  name: "",
  specialty: "",
  phone: "",
  newVisitMinutes: "",
  followUpMinutes: "",
  consultationFee: "",
  clinicShare: "",
  isActive: true,
};

function DoctorForm({ doctor, pending, onClose, onSubmit }) {
  const { t } = useTranslation("admin");
  const [form, setForm] = useState(
    doctor
      ? {
          ...doctor,
          newVisitMinutes: String(doctor.newVisitMinutes),
          followUpMinutes: String(doctor.followUpMinutes),
          consultationFee: String(doctor.consultationFee),
          clinicShare: String(doctor.clinicShare),
        }
      : emptyForm,
  );
  const [errors, setErrors] = useState({});

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { data, errors } = validateDoctor(form);
    if (data) onSubmit(data);
    else setErrors(errors);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label={t("doctors.form.name")} htmlFor="name" error={errors.name}>
        <Input
          id="name"
          value={form.name}
          onChange={(e) => setField("name", e.target.value)}
        />
      </FormField>

      <div className="grid grid-cols-2 gap-3">
        <FormField label={t("doctors.form.specialty")} htmlFor="specialty" error={errors.specialty}>
          <Input
            id="specialty"
            value={form.specialty}
            onChange={(e) => setField("specialty", e.target.value)}
          />
        </FormField>
        <FormField label={t("doctors.form.phone")} htmlFor="phone" error={errors.phone}>
          <Input
            id="phone"
            dir="ltr"
            className="text-start"
            placeholder="07701234567"
            value={form.phone}
            onChange={(e) => setField("phone", e.target.value)}
          />
        </FormField>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <FormField
          label={t("doctors.form.newVisit")}
          htmlFor="newVisitMinutes"
          error={errors.newVisitMinutes}
        >
          <NumberInput
            id="newVisitMinutes"
            value={form.newVisitMinutes}
            onValueChange={(value) => setField("newVisitMinutes", value)}
          />
        </FormField>
        <FormField
          label={t("doctors.form.followUp")}
          htmlFor="followUpMinutes"
          error={errors.followUpMinutes}
        >
          <NumberInput
            id="followUpMinutes"
            value={form.followUpMinutes}
            onValueChange={(value) => setField("followUpMinutes", value)}
          />
        </FormField>
        <FormField
          label={t("doctors.form.fee")}
          htmlFor="consultationFee"
          error={errors.consultationFee}
        >
          <NumberInput
            id="consultationFee"
            value={form.consultationFee}
            onValueChange={(value) => setField("consultationFee", value)}
          />
        </FormField>
        <FormField
          label={t("doctors.form.share")}
          htmlFor="clinicShare"
          error={errors.clinicShare}
        >
          <NumberInput
            id="clinicShare"
            value={form.clinicShare}
            onValueChange={(value) => setField("clinicShare", value)}
          />
        </FormField>
      </div>

      <Label className="flex cursor-pointer items-center gap-2">
        <Checkbox
          checked={form.isActive}
          onCheckedChange={(checked) => setField("isActive", checked === true)}
        />
        {t("doctors.form.active")}
      </Label>
      {!form.isActive && doctor?.upcomingAppointments > 0 && (
        <p className="text-sm text-warning">
          {t("doctors.form.stopWarning", { number: doctor.upcomingAppointments })}
        </p>
      )}

      <DialogFooter className="gap-2 sm:space-x-0">
        <Button type="submit" disabled={pending}>{t("doctors.form.save")}</Button>
        <Button type="button" variant="outline" onClick={onClose}>
          {t("doctors.form.cancel")}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function DoctorFormModal({ open, doctor, pending, onClose, onSubmit }) {
  const { t } = useTranslation("admin");
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-xl">
        <DialogHeader className="text-start sm:text-start">
          <DialogTitle>{doctor ? t("doctors.form.editTitle") : t("doctors.form.addTitle")}</DialogTitle>
          <DialogDescription>
            {t("doctors.form.hint")}
          </DialogDescription>
        </DialogHeader>
        <DoctorForm
          doctor={doctor}
          pending={pending}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      </DialogContent>
    </Dialog>
  );
}
