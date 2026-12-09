import NumberInput from "@/components/shared/NumberInput";
import PolicyRow from "./PolicyRow";

export default function PolicyField({ name, label, unit, hint, form, errors, onChange }) {
  return (
    <PolicyRow label={label} hint={hint} htmlFor={name} error={errors[name]}>
      <div className="flex items-center gap-2">
        <NumberInput id={name} value={form[name]} onValueChange={(value) => onChange(name, value)} />
        <span className="w-10 shrink-0 text-sm text-muted-foreground">{unit}</span>
      </div>
    </PolicyRow>
  );
}
