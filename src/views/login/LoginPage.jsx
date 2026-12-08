"use client";

import Image from "next/image";
import { ShieldCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import BirthDateInput from "@/components/shared/BirthDateInput";
import ChoiceGroup from "@/components/shared/ChoiceGroup";
import Field from "@/components/shared/Field";
import { useLogin } from "./useLogin";

export default function LoginPage() {
  const { t } = useTranslation();
  const l = useLogin();
  const registering = l.step === "register";

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-4">
      <LanguageSwitcher />
      <Card className="w-full max-w-md">
        <CardContent className="space-y-6 p-6">
          <div className="flex flex-col items-center gap-3 text-center">
            <Image src="/logo.png" alt={t("appName")} width={96} height={96} priority className="size-24 rounded-full" />
            <div>
              <h1 className="text-2xl font-bold">{registering ? t("login.register.title") : t("login.welcome")}</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {registering ? t("login.register.subtitle") : t("login.subtitle")}
              </p>
            </div>
          </div>

          <form className="space-y-4" onSubmit={l.submit} noValidate>
            {l.step === "phone" && (
              <>
                <Field label={t("login.phone")} htmlFor="phone" error={l.errors.phone}>
                  <Input
                    id="phone"
                    type="tel"
                    dir="ltr"
                    autoComplete="tel"
                    maxLength={11}
                    placeholder={t("login.phonePlaceholder")}
                    value={l.phone}
                    onChange={(e) => l.setPhone(e.target.value)}
                  />
                </Field>
                <Button type="submit" size="lg" className="w-full" disabled={l.pending}>
                  {t("login.sendCode")}
                </Button>
              </>
            )}

            {l.step === "code" && (
              <>
                <p className="text-center text-sm text-muted-foreground">{t("login.codeSentTo", { phone: l.phone })}</p>
                <Field label={t("login.code")} htmlFor="code" error={l.errors.code}>
                  <Input
                    id="code"
                    dir="ltr"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    autoFocus
                    maxLength={4}
                    placeholder="0000"
                    className="text-center text-lg tracking-[0.5em]"
                    value={l.code}
                    onChange={(e) => l.setCode(e.target.value)}
                  />
                </Field>
                <Button type="submit" size="lg" className="w-full" disabled={l.pending}>
                  {t("login.verify")}
                </Button>
                {l.debugCode && (
                  <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <ShieldCheck className="size-4" />
                    {t("login.demoCode", { code: l.debugCode })}
                  </p>
                )}
              </>
            )}

            {registering && (
              <>
                <Field label={t("family.name")} htmlFor="name" error={l.errors.name}>
                  <Input
                    id="name"
                    autoComplete="name"
                    placeholder={t("family.namePlaceholder")}
                    value={l.form.name}
                    onChange={(e) => l.set("name")(e.target.value)}
                  />
                </Field>
                <Field label={t("family.gender")} error={l.errors.gender}>
                  <ChoiceGroup
                    itemClassName="flex-1"
                    value={l.form.gender}
                    onChange={l.set("gender")}
                    options={["male", "female"].map((g) => ({ value: g, label: t(`gender.${g}`) }))}
                  />
                </Field>
                <Field label={t("family.birth")} htmlFor="birth" error={l.errors.birthDate}>
                  <BirthDateInput id="birth" value={l.form.birth} onChange={l.set("birth")} />
                </Field>
                <Button type="submit" size="lg" className="w-full" disabled={l.pending}>
                  {t("login.register.submit")}
                </Button>
              </>
            )}

            {l.step !== "phone" && (
              <Button type="button" variant="ghost" className="w-full" onClick={l.changePhone}>
                {t("login.changePhone")}
              </Button>
            )}
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
