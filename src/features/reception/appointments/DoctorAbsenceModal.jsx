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
import FormField from "@/components/shared/FormField";
import NumberInput from "@/components/shared/NumberInput";
import { TODAY } from "@/pages/reception/booking/schema";
import {
  absenceKinds,
  validateAbsence,
} from "@/pages/reception/appointments/schema";

const emptyForm = { doctorId: "", date: TODAY, kind: "delay", minutes: "" };

function AbsenceForm({ doctors, affectedBy, onClose, onSubmit }) {
  const { t } = useTranslation("reception");
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const affected = form.doctorId ? affectedBy(form.doctorId, form.date) : [];

  const handleSubmit = (e) => {
    e.preventDefault();
    const { data, errors } = validateAbsence(form, affected.length);
    if (data) onSubmit(data);
    else setErrors(errors);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label={t("appointments.absenceForm.doctor")} htmlFor="doctorId" error={errors.doctorId}>
        <Select
          value={form.doctorId}
          onValueChange={(v) => setField("doctorId", v)}
        >
          <SelectTrigger id="doctorId">
            <SelectValue placeholder={t("appointments.absenceForm.pickDoctor")} />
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

      <div className="grid grid-cols-2 gap-3">
        <FormField label={t("appointments.absenceForm.date")} htmlFor="date" error={errors.date}>
          <Input
            id="date"
            type="date"
            dir="ltr"
            className="text-start"
            min={TODAY}
            value={form.date}
            onChange={(e) => setField("date", e.target.value)}
          />
        </FormField>
        <FormField label={t("appointments.absenceForm.kind")} htmlFor="kind" error={errors.kind}>
          <Select value={form.kind} onValueChange={(v) => setField("kind", v)}>
            <SelectTrigger id="kind">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {absenceKinds.map((k) => (
                <SelectItem key={k.value} value={k.value}>
                  {k.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
      </div>

      {form.kind === "delay" && (
        <FormField label={t("appointments.absenceForm.minutes")} htmlFor="minutes" error={errors.minutes}>
          <NumberInput
            id="minutes"
            value={form.minutes}
            onValueChange={(value) => setField("minutes", value)}
          />
        </FormField>
      )}

      <p className="rounded-md bg-muted p-3 text-sm">
        {form.doctorId
          ? t("appointments.absenceForm.willNotify", { count: affected.length })
          : t("appointments.absenceForm.pickToCount")}
        {form.kind === "absent" &&
          ` ${t("appointments.absenceForm.rebookNote")}`}
      </p>

      <DialogFooter className="gap-2 sm:space-x-0">
        <Button type="submit">{t("appointments.absenceForm.send")}</Button>
        <Button type="button" variant="outline" onClick={onClose}>
          {t("appointments.absenceForm.cancel")}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function DoctorAbsenceModal({
  open,
  doctors,
  affectedBy,
  onClose,
  onSubmit,
}) {
  const { t } = useTranslation("reception");
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-start sm:text-start">
          <DialogTitle>{t("appointments.absenceForm.title")}</DialogTitle>
          <DialogDescription>
            {t("appointments.absenceForm.description")}
          </DialogDescription>
        </DialogHeader>
        <AbsenceForm
          doctors={doctors}
          affectedBy={affectedBy}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      </DialogContent>
    </Dialog>
  );
}
