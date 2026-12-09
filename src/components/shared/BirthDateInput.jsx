"use client";

import { useTranslation } from "react-i18next";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { monthNames } from "@/lib/dates";

const OLDEST_YEAR = 1920;

function Pick({ id, label, value, onChange, children }) {
  const { i18n } = useTranslation();
  // dir صريح لأن Select يحمل نسخة خاصة من react-direction فلا يرى DirectionBridge
  return (
    <Select dir={i18n.dir()} value={value} onValueChange={onChange}>
      <SelectTrigger id={id} aria-label={label} className="h-11 text-base">
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent className="max-h-64">{children}</SelectContent>
    </Select>
  );
}

export default function BirthDateInput({ id, value, onChange }) {
  const { t } = useTranslation();
  const set = (key) => (v) => onChange({ ...value, [key]: v });
  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: thisYear - OLDEST_YEAR + 1 }, (_, i) => thisYear - i);

  return (
    <div className="grid grid-cols-3 gap-2">
      <Pick id={id} label={t("family.day")} value={value.day} onChange={set("day")}>
        {Array.from({ length: 31 }, (_, i) => (
          <SelectItem key={i + 1} value={String(i + 1)}>{i + 1}</SelectItem>
        ))}
      </Pick>
      <Pick label={t("family.month")} value={value.month} onChange={set("month")}>
        {monthNames().map((name, i) => (
          <SelectItem key={name} value={String(i + 1)}>{name}</SelectItem>
        ))}
      </Pick>
      <Pick label={t("family.year")} value={value.year} onChange={set("year")}>
        {years.map((y) => (
          <SelectItem key={y} value={String(y)}>{y}</SelectItem>
        ))}
      </Pick>
    </div>
  );
}
