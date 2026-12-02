import FormField from "@/components/shared/FormField";
import NumberInput from "@/components/shared/NumberInput";

export default function PolicyField({
  name,
  label,
  unit,
  hint,
  form,
  errors,
  onChange,
}) {
  return (
    <div className="space-y-1.5">
      <FormField label={label} htmlFor={name} error={errors[name]}>
        <div className="flex items-center gap-2">
          <NumberInput
            id={name}
            value={form[name]}
            onValueChange={(value) => onChange(name, value)}
          />
          <span className="shrink-0 text-sm text-muted-foreground">{unit}</span>
        </div>
      </FormField>
      <p className="text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}
