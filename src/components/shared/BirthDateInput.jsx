"use client";

import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import { toDigits } from "@/lib/digits";

const PARTS = [
  { key: "day", length: 2 },
  { key: "month", length: 2 },
  { key: "year", length: 4 },
];

export default function BirthDateInput({ id, value, onChange }) {
  const { t } = useTranslation();
  return (
    <div className="grid grid-cols-3 gap-2">
      {PARTS.map(({ key, length }) => (
        <Input
          key={key}
          id={key === "day" ? id : undefined}
          aria-label={t(`family.${key}`)}
          placeholder={t(`family.${key}`)}
          inputMode="numeric"
          maxLength={length}
          className="text-center"
          value={value[key]}
          onChange={(e) => onChange({ ...value, [key]: toDigits(e.target.value) })}
        />
      ))}
    </div>
  );
}
