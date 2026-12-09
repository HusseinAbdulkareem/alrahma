import { useTranslation } from "react-i18next";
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
import { cn } from "@/lib/utils";
import FormField from "@/components/shared/FormField";
import { days, validateSchedule } from "@/pages/admin/schedules/schema";

function ScheduleForm({ schedule, others, pending, onClose, onSubmit }) {
  const { t } = useTranslation("admin");
  const [form, setForm] = useState(
    schedule ?? { days: [], from: "", to: "" },
  );
  const [errors, setErrors] = useState({});

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const toggleDay = (value) =>
    setField(
      "days",
      form.days.includes(value)
        ? form.days.filter((d) => d !== value)
        : [...form.days, value],
    );

  const handleSubmit = (e) => {
    e.preventDefault();
    const { data, errors } = validateSchedule(form, others);
    if (data) onSubmit(data);
    else setErrors(errors);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {schedule ? (
        <FormField label={t("schedules.form.day")} htmlFor="day" error={errors.day}>
          <Select value={form.day} onValueChange={(v) => setField("day", v)}>
            <SelectTrigger id="day">
              <SelectValue placeholder={t("schedules.form.pickDay")} />
            </SelectTrigger>
            <SelectContent>
              {days.map((d) => (
                <SelectItem key={d.value} value={d.value}>
                  {d.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
      ) : (
        <FormField label={t("schedules.form.days")} error={errors.days}>
          <div role="group" aria-label={t("schedules.form.days")} className="flex flex-wrap gap-2">
            {days.map((d) => {
              const on = form.days.includes(d.value);
              return (
                <button
                  key={d.value}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleDay(d.value)}
                  className={cn(
                    "h-9 rounded-md border px-3 text-sm transition-colors",
                    on
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input bg-background hover:bg-accent",
                  )}
                >
                  {d.label}
                </button>
              );
            })}
          </div>
        </FormField>
      )}

      <div className="grid grid-cols-2 gap-3">
        <FormField label={t("schedules.form.from")} htmlFor="from" error={errors.from}>
          <Input
            id="from"
            type="time"
            dir="ltr"
            className="text-start"
            value={form.from}
            onChange={(e) => setField("from", e.target.value)}
          />
        </FormField>
        <FormField label={t("schedules.form.to")} htmlFor="to" error={errors.to}>
          <Input
            id="to"
            type="time"
            dir="ltr"
            className="text-start"
            value={form.to}
            onChange={(e) => setField("to", e.target.value)}
          />
        </FormField>
      </div>

      <DialogFooter className="gap-2 sm:space-x-0">
        <Button type="submit" disabled={pending}>{t("schedules.form.save")}</Button>
        <Button type="button" variant="outline" onClick={onClose}>
          {t("schedules.form.cancel")}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function ScheduleFormModal({
  open,
  schedule,
  others,
  pending,
  onClose,
  onSubmit,
}) {
  const { t } = useTranslation("admin");
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-start sm:text-start">
          <DialogTitle>{schedule ? t("schedules.form.editTitle") : t("schedules.form.addTitle")}</DialogTitle>
        </DialogHeader>
        <ScheduleForm
          schedule={schedule}
          others={others}
          pending={pending}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      </DialogContent>
    </Dialog>
  );
}
