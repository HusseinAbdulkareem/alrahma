"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { EMPTY_BIRTH, birthToISO, validate } from "@/lib/person-schema";
import { useAction, useFamily } from "@/lib/query";
import { clearSession, setNotifyOn, useStore } from "@/lib/store";
import { GENDER_OF, memberSchema } from "./schema";

const EMPTY = { name: "", relation: null, gender: null, birth: EMPTY_BIRTH };

export function useAccount() {
  const { t } = useTranslation();
  const { notifyOn } = useStore();
  const query = useFamily();
  const { run, pending } = useAction();
  const [form, setForm] = useState(null); // null = نافذة الإضافة مسدودة
  const [errors, setErrors] = useState({});
  const [removing, setRemoving] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const family = query.data ?? [];

  const set = (key) => (value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key === "birth" ? "birthDate" : key]: undefined }));
  };

  const submit = (event) => {
    event.preventDefault();
    const { data, errors: found } = validate(memberSchema(), {
      name: form.name,
      relation: form.relation,
      gender: GENDER_OF[form.relation] ?? form.gender,
      birthDate: birthToISO(form.birth),
    });
    if (!data) return setErrors(found);
    run({
      path: "patient/family",
      body: data,
      done: () => {
        setForm(null);
        toast.success(t("family.addedToast"));
      },
    });
  };

  const confirmRemove = () => {
    run({
      method: "DELETE",
      path: `patient/family/${removing.patientId}`,
      done: () => toast.success(t("account.removedToast")),
    });
    setRemoving(null);
  };

  const deleteAccount = () => run({ method: "DELETE", path: "patient/account", done: clearSession });

  // يُلغى الرمز في الخادم، ويُمسح من المتصفح حتى لو تعذّر الاتصال
  const signOut = () => api("auth/logout", { method: "POST" }).finally(clearSession).catch(() => {});

  return {
    query,
    holder: family.find((p) => p.relation === "self"),
    family,
    notifyOn,
    setNotifyOn,
    pending,
    form,
    errors,
    set,
    submit,
    openAdd: () => {
      setForm(EMPTY);
      setErrors({});
    },
    closeAdd: () => setForm(null),
    removing,
    askRemove: setRemoving,
    closeRemove: () => setRemoving(null),
    confirmRemove,
    deleting,
    askDelete: () => setDeleting(true),
    closeDelete: () => setDeleting(false),
    deleteAccount,
    signOut,
  };
}
