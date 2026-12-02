import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatTime } from "@/lib/utils";

export default function SlotPicker({
  slots,
  hasShift,
  hasDoctor,
  value,
  onChange,
  error,
}) {
  if (!hasDoctor) {
    return <p className="text-sm text-muted-foreground">اختر الطبيب والتاريخ لعرض المواعيد.</p>;
  }
  if (!hasShift) {
    return (
      <p className="text-sm text-muted-foreground">
        الطبيب ما عنده دوام بهذا اليوم، جرّب تاريخ ثاني.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
        {slots.map((slot) => (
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
