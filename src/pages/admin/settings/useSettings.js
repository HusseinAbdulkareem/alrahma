import { useState } from "react";
import { useAction } from "@/lib/query";
import { validatePolicies } from "./schema";

const toForm = (policies) =>
  Object.fromEntries(
    Object.entries(policies).map(([key, value]) => [
      key,
      // سعر الدولار 0 يعني أنه لم يُحدَّد بعد
      key === "usdRate" && Number(value) === 0 ? "" : String(value),
    ]),
  );

export function useSettings(policies) {
  const saved = toForm(policies);
  const [form, setForm] = useState(saved);
  const [errors, setErrors] = useState({});
  const { run, pending } = useAction();

  const changed = Object.keys(saved).filter((key) => saved[key] !== form[key]);

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const save = (e) => {
    e.preventDefault();
    const { data, errors } = validatePolicies(form, saved.usdRate !== "");
    if (!data) {
      setErrors(errors);
      return;
    }
    // يُرسل ما تغيّر فقط حتى يبقى سجل العمليات واضحًا
    const body = Object.fromEntries(
      Object.entries(data).filter(([key]) => changed.includes(key)),
    );
    run({ method: "put", url: "admin/settings", body });
  };

  const reset = () => {
    setForm(saved);
    setErrors({});
  };

  return { form, errors, isDirty: changed.length > 0, pending, setField, save, reset };
}
