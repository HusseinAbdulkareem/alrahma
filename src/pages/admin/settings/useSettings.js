import i18n from "@/i18n";
import { useState } from "react";
import { toast } from "sonner";
import { validatePolicies } from "./schema";

// الدمي داتا (تنحذف لما يجهز الباك إند)
export const initialPolicies = {
  bookingAheadDays: 14,
  cancelWindowHours: 2,
  noShowLimit: 3,
  noShowBlockDays: 30,
  depositAmount: 5000,
  prescriptionValidityDays: 30,
};

const toForm = (policies) =>
  Object.fromEntries(Object.entries(policies).map(([k, v]) => [k, String(v)]));

export function useSettings() {
  const [saved, setSaved] = useState(toForm(initialPolicies));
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
