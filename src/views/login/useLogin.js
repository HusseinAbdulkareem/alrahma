"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { toDigits } from "@/lib/digits";
import { EMPTY_BIRTH, birthToISO, validate } from "@/lib/person-schema";
import { useAction } from "@/lib/query";
import { setSession, useStore } from "@/lib/store";
import { codeSchema, phoneSchema, registerSchema } from "./schema";

export function useLogin() {
  const router = useRouter();
  const { token } = useStore();
  const { run, pending } = useAction();

  // phone → code → (register إذا الرقم جديد)
  const [step, setStep] = useState("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [debugCode, setDebugCode] = useState(null);
  const [registrationToken, setRegistrationToken] = useState(null);
  const [form, setForm] = useState({ name: "", gender: null, birth: EMPTY_BIRTH });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (token) router.replace("/");
  }, [token, router]);

  const check = (schema, value, key) => {
    const result = schema.safeParse(value);
    setErrors(result.success ? {} : { [key]: result.error.issues[0].message });
    return result.success;
  };

  const sendCode = () => {
    if (!check(phoneSchema(), phone, "phone")) return;
    run({
      path: "patient/auth/code",
      body: { phone },
      done: (data) => {
        setDebugCode(data.debugCode);
        setStep("code");
      },
    });
  };

  const verify = () => {
    if (!check(codeSchema(), code, "code")) return;
    run({
      path: "patient/auth/verify",
      body: { phone, code },
      done: (data) => {
        if (!data.needsRegistration) return setSession(data.token);
        setRegistrationToken(data.registrationToken);
        setStep("register");
      },
      failed: (error) => setErrors({ code: error.message }),
    });
  };

  const createAccount = () => {
    const { data, errors: found } = validate(registerSchema(), {
      name: form.name,
      gender: form.gender,
      birthDate: birthToISO(form.birth),
    });
    if (!data) return setErrors(found);
    run({
      path: "patient/auth/register",
      body: { registrationToken, ...data },
      done: (session) => setSession(session.token),
      failed: (error) => toast.error(error.message),
    });
  };

  const changePhone = () => {
    setStep("phone");
    setCode("");
    setErrors({});
  };

  const set = (key) => (value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key === "birth" ? "birthDate" : key]: undefined }));
  };

  const submit = (event) => {
    event.preventDefault();
    ({ phone: sendCode, code: verify, register: createAccount })[step]();
  };

  return {
    step,
    phone,
    setPhone: (value) => setPhone(toDigits(value)),
    code,
    setCode: (value) => setCode(toDigits(value)),
    debugCode,
    form,
    set,
    errors,
    pending,
    submit,
    changePhone,
  };
}
