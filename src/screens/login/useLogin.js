import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useAction } from "@/lib/query";
import { setSession } from "@/lib/session";
import { toast } from "@/lib/toast";
import { EMPTY_BIRTH, birthToISO, validate } from "@/lib/person-schema";
import { codeSchema, firstError, phoneSchema, registerSchema } from "./schema";

export function useLogin() {
  const { t } = useTranslation();
  const { run, pending } = useAction();
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState("phone");
  const [error, setError] = useState(null);
  const [debugCode, setDebugCode] = useState(null);
  const [registrationToken, setRegistrationToken] = useState(null);

  const [name, setName] = useState("");
  const [gender, setGender] = useState(null);
  const [birth, setBirth] = useState(EMPTY_BIRTH);
  const [errors, setErrors] = useState({});

  const sendCode = () => {
    const err = firstError(phoneSchema().safeParse(phone));
    setError(err);
    if (err) return;
    run({
      path: "patient/auth/code",
      body: { phone },
      silent: true,
      done: (data) => {
        setDebugCode(data.debugCode ?? null);
        setStep("code");
      },
      failed: (e) => setError(e.message),
    });
  };

  const verify = () => {
    const err = firstError(codeSchema().safeParse(code));
    setError(err);
    if (err) return;
    run({
      path: "patient/auth/verify",
      body: { phone, code },
      silent: true,
      done: (data) => {
        if (!data.needsRegistration) return setSession(data.token);
        setRegistrationToken(data.registrationToken);
        setStep("register");
      },
      failed: (e) => setError(e.message),
    });
  };

  const changePhone = () => {
    setStep("phone");
    setCode("");
    setError(null);
    setErrors({});
  };

  const createAccount = () => {
    const { data, errors: found } = validate(registerSchema(), { name, gender, birthDate: birthToISO(birth) });
    if (!data) return setErrors(found);
    run({
      path: "patient/auth/register",
      body: { registrationToken, ...data },
      silent: true,
      done: (session) => setSession(session.token),
      failed: (e) => toast.error(e.message || t("errors.unknown")),
    });
  };

  const clear = (key) => setErrors((prev) => ({ ...prev, [key]: undefined }));

  return {
    phone, setPhone, code, setCode, step, error, debugCode, pending, sendCode, verify, changePhone,
    name, setName: (v) => { setName(v); clear("name"); },
    gender, setGender: (v) => { setGender(v); clear("gender"); },
    birth, setBirth: (v) => { setBirth(v); clear("birthDate"); },
    errors, createAccount,
  };
}
