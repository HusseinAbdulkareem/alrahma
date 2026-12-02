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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import FormField from "@/components/shared/FormField";
import { days, validateSchedule } from "@/pages/admin/schedules/schema";

function ScheduleForm({ schedule, others, onClose, onSubmit }) {
  const [form, setForm] = useState(
    schedule ?? { day: "", from: "", to: "" },
  );
  const [errors, setErrors] = useState({});

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { data, errors } = validateSchedule(form, others);
    if (data) onSubmit(data);
    else setErrors(errors);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label="اليوم" htmlFor="day" error={errors.day}>
        <Select value={form.day} onValueChange={(v) => setField("day", v)}>
          <SelectTrigger id="day" dir="rtl">
            <SelectValue placeholder="اختر اليوم" />
          </SelectTrigger>
          <SelectContent dir="rtl">
            {days.map((d) => (
              <SelectItem key={d.value} value={d.value}>
                {d.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <div className="grid grid-cols-2 gap-3">
        <FormField label="من" htmlFor="from" error={errors.from}>
          <Input
            id="from"
            type="time"
            dir="ltr"
            className="text-right"
            value={form.from}
            onChange={(e) => setField("from", e.target.value)}
          />
        </FormField>
        <FormField label="إلى" htmlFor="to" error={errors.to}>
          <Input
            id="to"
            type="time"
            dir="ltr"
            className="text-right"
            value={form.to}
            onChange={(e) => setField("to", e.target.value)}
          />
        </FormField>
      </div>

      <DialogFooter className="gap-2 sm:space-x-0">
        <Button type="submit">حفظ</Button>
        <Button type="button" variant="outline" onClick={onClose}>
          إلغاء
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function ScheduleFormModal({
  open,
  schedule,
  others,
  onClose,
  onSubmit,
}) {
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-right sm:text-right">
          <DialogTitle>{schedule ? "تعديل دوام" : "إضافة دوام"}</DialogTitle>
        </DialogHeader>
        <ScheduleForm
          schedule={schedule}
          others={others}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      </DialogContent>
    </Dialog>
  );
}
