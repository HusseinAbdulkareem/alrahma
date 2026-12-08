import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDebounced } from "@/hooks/useDebounced";
import { useApi } from "@/lib/query";

// اختيار مريض بالبحث بالاسم أو الهاتف. value: { id, name, phone } أو null
export default function PatientSearch({ id, endpoint = "reception/patients", value, onChange }) {
  const { t } = useTranslation();
  const [term, setTerm] = useState("");
  const search = useDebounced(term.trim());
  const ready = !value && search.length >= 2;
  const query = useApi(endpoint, { search, perPage: 8 }, { enabled: ready });
  const results = query.data?.items ?? query.data ?? [];

  if (value) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-md border px-3 py-1.5">
        <span className="min-w-0 truncate text-sm">
          <span className="font-semibold">{value.name}</span>
          <span className="ms-2 text-muted-foreground">
            <span dir="ltr">{value.phone}</span>
          </span>
        </span>
        <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>
          {t("patientSearch.change")}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <Input
        id={id}
        autoComplete="off"
        placeholder={t("patientSearch.placeholder")}
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
      />
      {ready && query.data && (
        <ul className="max-h-48 overflow-y-auto rounded-md border">
          {results.length === 0 && (
            <li className="px-3 py-2 text-sm text-muted-foreground">{t("patientSearch.none")}</li>
          )}
          {results.map((patient) => (
            <li key={patient.id}>
              <button
                type="button"
                className="flex w-full justify-between gap-2 px-3 py-2 text-start text-sm hover:bg-muted"
                onClick={() => {
                  setTerm("");
                  onChange(patient);
                }}
              >
                <span>{patient.name}</span>
                <span className="text-muted-foreground" dir="ltr">{patient.phone}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
