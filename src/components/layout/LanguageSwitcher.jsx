"use client";

import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { LANGUAGES } from "@/i18n";
import { setLanguage } from "@/lib/store";

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const next = i18n.language === "ar" ? "en" : "ar";

  return (
    <Button variant="outline" size="icon" lang={next} aria-label={LANGUAGES[next].label} onClick={() => setLanguage(next)}>
      {LANGUAGES[next].short}
    </Button>
  );
}
