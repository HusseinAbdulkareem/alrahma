import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useApi } from "@/lib/query";
import { cn } from "@/lib/utils";

// اختيار الدواء من الموجود فعلًا في الصيدلية (فعّال، له مخزون، وغير منتهي الصلاحية)
export default function MedicineSelect({ value, name, taken = [], invalid, onPick }) {
  const { t } = useTranslation("doctor");
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState("");
  const query = useApi("doctor/medicines", undefined, { staleTime: 60000 });
  const medicines = query.data ?? [];

  const shown = medicines.filter((m) => m.name.toLowerCase().includes(term.trim().toLowerCase()));

  return (
    <Popover open={open} onOpenChange={(o) => { setOpen(o); if (!o) setTerm(""); }}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-label={t("consult.drugName")}
          aria-invalid={invalid}
          className={cn("w-full justify-between font-normal", !name && "text-muted-foreground", invalid && "border-destructive")}
        >
          <span className="truncate">{name || t("consult.pickDrug")}</span>
          <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-2" align="start">
        <Input
          autoFocus
          placeholder={t("consult.searchDrug")}
          aria-label={t("consult.searchDrug")}
          value={term}
          onChange={(e) => setTerm(e.target.value)}
        />
        <ul className="mt-2 max-h-56 overflow-y-auto" role="listbox">
          {shown.length === 0 && (
            <li className="px-2 py-3 text-center text-sm text-muted-foreground">
              {medicines.length === 0 ? t("consult.noDrugsInPharmacy") : t("consult.noDrugMatch")}
            </li>
          )}
          {shown.map((m) => {
            const used = m.id !== value && taken.includes(m.id);
            return (
              <li key={m.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={m.id === value}
                  disabled={used}
                  className="flex w-full items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-start text-sm hover:bg-accent disabled:opacity-40"
                  onClick={() => {
                    onPick(m);
                    setOpen(false);
                  }}
                >
                  <span className="flex items-center gap-2">
                    {m.id === value ? <Check className="h-4 w-4" /> : <span className="w-4" />}
                    {m.name}
                  </span>
                  <span className="text-xs text-muted-foreground">{t("consult.inStock", { count: m.stock })}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
