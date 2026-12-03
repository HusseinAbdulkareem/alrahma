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

const emptyForm = { patientId: "", doctorId: "" };

function WalkInForm({ patients, doctors, onClose, onSubmit }) {
  const { t } = useTranslation("reception");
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
      <FormField label={t("queue.walkInForm.patient")} htmlFor="patientId" error={errors.patientId}>
        <Select
          value={form.patientId}
          onValueChange={(v) => setField("patientId", v)}
        >
          <SelectTrigger id="patientId">
            <SelectValue placeholder={t("queue.walkInForm.pickPatient")} />
          </SelectTrigger>
          <SelectContent>
            {patients.map((p) => (
              <SelectItem key={p.id} value={String(p.id)}>
                {p.name} — {p.phone}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <FormField label={t("queue.walkInForm.doctor")} htmlFor="doctorId" error={errors.doctorId}>
        <Select
          value={form.doctorId}
          onValueChange={(v) => setField("doctorId", v)}
        >
          <SelectTrigger id="doctorId">
            <SelectValue placeholder={t("queue.walkInForm.pickDoctor")} />
          </SelectTrigger>
          <SelectContent>
            {doctors.map((d) => (
              <SelectItem key={d.id} value={String(d.id)}>
                {d.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <DialogFooter className="gap-2 sm:space-x-0">
        <Button type="submit">{t("queue.walkInForm.add")}</Button>
        <Button type="button" variant="outline" onClick={onClose}>
          {t("queue.walkInForm.cancel")}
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
  const { t } = useTranslation("reception");
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-start sm:text-start">
          <DialogTitle>{t("queue.walkInForm.title")}</DialogTitle>
          <DialogDescription>
            {t("queue.walkInForm.description")}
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
