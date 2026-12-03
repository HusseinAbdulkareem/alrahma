import i18n from "@/i18n";
import { useState } from "react";
import { toast } from "sonner";
import { policies } from "@/data";
import { validatePolicies } from "./schema";

const toForm = (policies) =>
  Object.fromEntries(Object.entries(policies).map(([k, v]) => [k, String(v)]));

export function useSettings() {
  const [saved, setSaved] = useState(toForm(policies));
  const [form, setForm] = useState(saved);
  const [errors, setErrors] = useState({});

  const isDirty = Object.keys(saved).some((key) => saved[key] !== form[key]);

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const save = (e) => {
    e.preventDefault();
    const { data, errors } = validatePolicies(form);
    if (!data) {
      setErrors(errors);
      return;
    }
    const next = toForm(data);
    setSaved(next);
    setForm(next);
    toast.success(i18n.t("admin:settings.toast.saved"));
  };

  const reset = () => {
    setForm(saved);
    setErrors({});
  };

  return { form, errors, isDirty, setField, save, reset };
}
