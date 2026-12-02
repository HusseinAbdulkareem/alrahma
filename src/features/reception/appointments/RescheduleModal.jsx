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
      <FormField label="التاريخ الجديد" htmlFor="date" error={errors.date}>
        <Input
          id="date"
          type="date"
          dir="ltr"
          className="text-right"
          min={TODAY}
          value={form.date}
          onChange={(e) => setField("date", e.target.value)}
        />
      </FormField>

      <div className="space-y-2">
        <Label>المواعيد الفاضية</Label>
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
        <Button type="submit">حفظ الموعد الجديد</Button>
        <Button type="button" variant="outline" onClick={onClose}>
          إلغاء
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
  return (
    <Dialog open={!!appointment} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-xl">
        <DialogHeader className="text-right sm:text-right">
          <DialogTitle>تغيير موعد {appointment?.patient}</DialogTitle>
          <DialogDescription>
            مع {appointment?.doctor.name}. المريض يوصله إشعار بالموعد الجديد.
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
