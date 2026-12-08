import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ar, enUS } from "react-day-picker/locale";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn, formatDate } from "@/lib/utils";

const locales = { ar, en: enUS };

// "2026-12-02" <-> Date (وقت الظهر حتى لا يتأثر بفرق التوقيت)
const toDate = (iso) => (iso ? new Date(`${iso}T12:00:00`) : undefined);
const toIso = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

// منتقي تاريخ من shadcn (Popover + Calendar)، قيمته نص ISO
// min / max: نص ISO، yearPicker: قوائم السنة والشهر (مثل تاريخ الميلاد)
export default function DatePicker({
  id,
  value,
  onChange,
  min,
  max,
  placeholder,
  yearPicker = false,
  className,
  "aria-label": ariaLabel,
}) {
  const { i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const selected = toDate(value);

  const minDate = toDate(min);
  const maxDate = toDate(max);
  const disabled = [
    ...(minDate ? [{ before: minDate }] : []),
    ...(maxDate ? [{ after: maxDate }] : []),
  ];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          aria-label={ariaLabel}
          className={cn(
            "w-full justify-start gap-2 font-normal",
            !value && "text-muted-foreground",
            className,
          )}
        >
          <CalendarIcon className="h-4 w-4" />
          {value ? formatDate(value) : placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          className="[--cell-size:2.5rem]"
          mode="single"
          dir={i18n.dir()}
          locale={locales[i18n.language] ?? enUS}
          selected={selected}
          defaultMonth={selected ?? minDate}
          disabled={disabled}
          captionLayout={yearPicker ? "dropdown" : "label"}
          startMonth={yearPicker ? new Date(1920, 0) : minDate}
          endMonth={yearPicker ? maxDate ?? new Date() : undefined}
          onSelect={(date) => {
            if (!date) return;
            onChange(toIso(date));
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
