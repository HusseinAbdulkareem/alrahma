import { useState } from "react";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useApp } from "@/lib/store";
import { GENDER_OF, memberSchema, toISO, validate } from "./schema";

const EMPTY = { name: "", relation: null, gender: null, birth: { day: "", month: "", year: "" } };

export function useAddFamily() {
  const { t } = useTranslation();
  const router = useRouter();
  const { addFamilyMember } = useApp();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  const set = (key) => (value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    // نمسح الخطأ بس للحقل الي ينعدل
    setErrors((prev) => ({ ...prev, [key === "birth" ? "birthDate" : key]: undefined }));
  };

  // الصلة تحدد الجنس، إلا "فرد آخر" نخلي المستخدم يختار
  const needsGender = form.relation === "other";
  const gender = GENDER_OF[form.relation] ?? form.gender;

  const submit = () => {
    const { data, errors: found } = validate(memberSchema(), {
      name: form.name,
      relation: form.relation,
      gender,
      birthDate: toISO(form.birth),
    });
    if (!data) return setErrors(found);
    const result = addFamilyMember(data);
    if (result.error) return setErrors({ name: t(`family.errors.${result.error}`) });
    router.back();
  };

  return { form, errors, set, needsGender, submit, close: () => router.back() };
}
