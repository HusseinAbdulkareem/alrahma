import { AlertCircle } from "lucide-react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";

export default function FormField({ label, htmlFor, error, children }) {
  return (
    <Field data-invalid={!!error} className="gap-1.5">
      <FieldLabel htmlFor={htmlFor}>{label}</FieldLabel>
      {children}
      {error && (
        <FieldError className="flex items-center gap-1 text-xs">
          <AlertCircle className="h-3.5 w-3.5" />
          {error}
        </FieldError>
      )}
    </Field>
  );
}
