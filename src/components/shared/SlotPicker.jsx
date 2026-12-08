import { AlertCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { formatTime } from "@/lib/utils";

// day: رد الخادم عن أوقات يوم { hasShift, absent, slots }، أو undefined قبل وصوله
export default function SlotPicker({
  day,
  hasDoctor,
  value,
  onChange,
  onUndoAbsence,
  error,
}) {
  const { t } = useTranslation();
  const note = (text) => <p className="text-sm text-muted-foreground">{text}</p>;

  if (!hasDoctor) return note(t("slots.pick"));
  if (!day) return note(t("loading"));
  if (day.absent) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-sm text-warning">{t("slots.absent")}</p>
        {onUndoAbsence && (
          <Button type="button" size="sm" variant="outline" onClick={onUndoAbsence}>
            {t("slots.undoAbsence")}
          </Button>
        )}
      </div>
    );
  }
  if (!day.hasShift) return note(t("slots.noShift"));

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
        {day.slots.map((slot) => (
          <Button
            key={slot.time}
            type="button"
            size="sm"
            variant={slot.time === value ? "default" : "outline"}
            disabled={slot.taken}
            className={slot.taken ? "line-through" : ""}
            onClick={() => onChange(slot.time)}
          >
            {formatTime(slot.time)}
          </Button>
        ))}
      </div>
      {error && (
        <p className="flex items-center gap-1 text-xs text-destructive">
          <AlertCircle className="h-3.5 w-3.5" />
          {error}
        </p>
      )}
    </div>
  );
}
