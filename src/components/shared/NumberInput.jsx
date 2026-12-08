import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

const format = (raw) => {
  if (!raw) return "";
  const [integer, decimal] = raw.split(".");
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return decimal === undefined ? grouped : `${grouped}.${decimal}`;
};

const clean = (text, decimal) => {
  const latin = text.replace(/[٠-٩]/g, (d) => ARABIC_DIGITS.indexOf(d));
  const [integer, ...rest] = latin.replace(decimal ? /[^\d.]/g : /\D/g, "").split(".");
  return rest.length ? `${integer}.${rest.join("")}` : integer;
};

// القيمة المخزنة أرقام فقط دون فواصل، والفواصل للعرض فقط
export default function NumberInput({
  value,
  onValueChange,
  decimal = false,
  className,
  ...props
}) {
  return (
    <Input
      {...props}
      dir="ltr"
      inputMode={decimal ? "decimal" : "numeric"}
      className={cn("text-start", className)}
      value={format(value)}
      onChange={(e) => onValueChange(clean(e.target.value, decimal))}
    />
  );
}
