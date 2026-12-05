import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useApp } from "@/lib/store";
import { accountHolder } from "@/data";
import { registerSchema, toISO, validate } from "@/screens/family/schema";
import { codeSchema, firstError, phoneSchema } from "./schema";

const EMPTY_BIRTH = { day: "", month: "", year: "" };

export function useLogin() {
  const { t } = useTranslation();
  const { signIn, hasAccount, register } = useApp();
  // الدمي داتا: رقم الحساب التجريبي
  const [phone, setPhone] = useState(accountHolder.phone);
  const [code, setCode] = useState("");
  // phone → code → (register إذا الرقم جديد)
  const [step, setStep] = useState("phone");
  const [error, setError] = useState(null);

  // بيانات التسجيل لأول مرة
  const [name, setName] = useState("");
  const [gender, setGender] = useState(null);
  const [birth, setBirth] = useState(EMPTY_BIRTH);
  const [errors, setErrors] = useState({});

  const sendCode = () => {
    const err = firstError(phoneSchema().safeParse(phone));
    setError(err);
    if (!err) setStep("code");
  };

  const verify = () => {
    const err = firstError(codeSchema().safeParse(code));
    setError(err);
    if (err) return;
    // رقم مسجَّل → ندخل، وإذا جديد نكمل بياناته أول مرة
    // الدخول يتم تلقائيًا عبر الشاشات المحمية
    if (!(hasAccount(phone) && signIn(phone))) setStep("register");
  };

  const changePhone = () => {
    setStep("phone");
    setCode("");
    setError(null);
    setErrors({});
  };

  const createAccount = () => {
    const { data, errors: found } = validate(registerSchema(), { name, gender, birthDate: toISO(birth) });
    if (!data) return setErrors(found);
    const result = register({ phone, ...data });
    if (result.error) setErrors({ name: t(`family.errors.${result.error}`) });
  };

  const clear = (key) => setErrors((prev) => ({ ...prev, [key]: undefined }));

  return {
    phone, setPhone, code, setCode, step, error, sendCode, verify, changePhone,
    name, setName: (v) => { setName(v); clear("name"); },
    gender, setGender: (v) => { setGender(v); clear("gender"); },
    birth, setBirth: (v) => { setBirth(v); clear("birthDate"); },
    errors, createAccount,
  };
}
