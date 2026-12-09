import { useState } from "react";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { EMPTY_BIRTH, birthToISO, validate } from "@/lib/person-schema";
import { useAction } from "@/lib/query";
import { toast } from "@/lib/toast";
import { GENDER_OF, memberSchema } from "./schema";

const EMPTY = { name: "", relation: null, gender: null, birth: EMPTY_BIRTH };

export function useAddFamily() {
  const { t } = useTranslation();
  const router = useRouter();
  const { run, pending } = useAction();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  const set = (key) => (value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key === "birth" ? "birthDate" : key]: undefined }));
  };

  const needsGender = form.relation === "other";

  const submit = () => {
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
      silent: true,
      done: () => {
        toast.success(t("family.addedToast"));
        router.back();
      },
    });
  };

  return { form, errors, set, needsGender, pending, submit, close: () => router.back() };
}
