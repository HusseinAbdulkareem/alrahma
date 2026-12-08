import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// اختيار واحد من أزرار (بديل القائمة المنسدلة للخيارات القليلة)
export default function ChoiceGroup({ options, value, onChange, className, itemClassName }) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {options.map((option) => (
        <Button
          key={option.value ?? "all"}
          type="button"
          variant={value === option.value ? "default" : "outline"}
          aria-pressed={value === option.value}
          className={itemClassName}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}
