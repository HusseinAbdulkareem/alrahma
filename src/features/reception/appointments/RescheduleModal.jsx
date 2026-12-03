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
import { Label } from "@/components/ui/label";
import FormField from "@/components/shared/FormField";
import SlotPicker from "@/components/shared/SlotPicker";
import { TODAY } from "@/pages/reception/booking/schema";
import { validateReschedule } from "@/pages/reception/appointments/schema";

function RescheduleForm({ appointment, getSlots, onClose, onSubmit }) {
  const { t } = useTranslation("reception");
  const [form, setForm] = useState({ date: appointment.date, time: "" });
  const [errors, setErrors] = useState({});

  const setField = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
      ...(field === "date" ? { time: "" } : {}),
    }));
    setErrors((prev) => ({ ...prev, [field]: undefined, time: undefined }));
  };

  const { slots, hasShift } = getSlots(
    appointment.doctorId,
    form.date,
    appointment.id,
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    const { data, errors } = validateReschedule(form);
    if (data) onSubmit(data);
    else setErrors(errors);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label={t("appointments.reschedule.newDate")} htmlFor="date" error={errors.date}>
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

      <div className="space-y-2">
        <Label>{t("booking.available")}</Label>
        <SlotPicker
          slots={slots}
          hasShift={hasShift}
          hasDoctor
          value={form.time}
          onChange={(time) => setField("time", time)}
          error={errors.time}
        />
      </div>

      <DialogFooter className="gap-2 sm:space-x-0">
        <Button type="submit">{t("appointments.reschedule.save")}</Button>
        <Button type="button" variant="outline" onClick={onClose}>
          {t("appointments.reschedule.cancel")}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function RescheduleModal({
  appointment,
  getSlots,
  onClose,
  onSubmit,
}) {
  const { t } = useTranslation("reception");
  return (
    <Dialog open={!!appointment} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-xl">
        <DialogHeader className="text-start sm:text-start">
          <DialogTitle>{t("appointments.reschedule.title", { patient: appointment?.patient })}</DialogTitle>
          <DialogDescription>
            {t("appointments.reschedule.description", { doctor: appointment?.doctor.name })}
          </DialogDescription>
        </DialogHeader>
        {appointment && (
          <RescheduleForm
            key={appointment.id}
            appointment={appointment}
            getSlots={getSlots}
            onClose={onClose}
            onSubmit={onSubmit}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
