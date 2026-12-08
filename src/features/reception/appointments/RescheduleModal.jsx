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
import DatePicker from "@/components/shared/DatePicker";
import FormField from "@/components/shared/FormField";
import SlotPicker from "@/components/shared/SlotPicker";
import { useApi } from "@/lib/query";
import { today } from "@/lib/utils";
import { validateReschedule } from "@/pages/reception/appointments/schema";

function RescheduleForm({ appointment, pending, onClose, onSubmit }) {
  const { t } = useTranslation("reception");
  const [form, setForm] = useState({
    // الموعد المنتظر لإعادة الحجز قد يكون تاريخه قد فات
    date: appointment.date < today() ? today() : appointment.date,
    time: "",
  });
  const [errors, setErrors] = useState({});

  const setField = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
      ...(field === "date" ? { time: "" } : {}),
    }));
    setErrors((prev) => ({ ...prev, [field]: undefined, time: undefined }));
  };

  // يُرسل رقم الموعد حتى لا يُحسب وقته الحالي محجوزاً
  const day = useApi(`reception/doctors/${appointment.doctorId}/slots`, {
    date: form.date,
    visitType: appointment.visitType,
    appointmentId: appointment.id,
  }).data;

  const handleSubmit = (e) => {
    e.preventDefault();
    const { data, errors } = validateReschedule(form);
    if (data) onSubmit(data);
    else setErrors(errors);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label={t("appointments.reschedule.newDate")} htmlFor="date" error={errors.date}>
        <DatePicker
          id="date"
          min={today()}
          value={form.date}
          onChange={(value) => setField("date", value)}
        />
      </FormField>

      <div className="space-y-2">
        <Label>{t("booking.available")}</Label>
        <SlotPicker
          day={day}
          hasDoctor
          value={form.time}
          onChange={(time) => setField("time", time)}
          error={errors.time}
        />
      </div>

      <DialogFooter className="gap-2 sm:space-x-0">
        <Button type="submit" disabled={pending}>{t("appointments.reschedule.save")}</Button>
        <Button type="button" variant="outline" onClick={onClose}>
          {t("appointments.reschedule.cancel")}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function RescheduleModal({
  appointment,
  pending,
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
            {t("appointments.reschedule.description", { doctor: appointment?.doctor })}
          </DialogDescription>
        </DialogHeader>
        {appointment && (
          <RescheduleForm
            key={appointment.id}
            appointment={appointment}
            pending={pending}
            onClose={onClose}
            onSubmit={onSubmit}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
