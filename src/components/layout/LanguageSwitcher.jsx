import { useTranslation } from "react-i18next";
import { LANGUAGES } from "@/i18n";

export default function LanguageSwitcher() {
  const { i18n, t } = useTranslation();

  return (
    <div
      role="group"
      aria-label={t("language")}
      className="flex items-center gap-1 rounded-lg bg-muted p-1"
    >
      {Object.entries(LANGUAGES).map(([code, lang]) => (
        <button
          key={code}
          type="button"
          title={lang.label}
          aria-pressed={i18n.language === code}
          onClick={() => i18n.changeLanguage(code)}
          className={`rounded-md px-2.5 py-1.5 text-sm font-semibold transition-colors ${
            i18n.language === code ? "bg-background shadow-sm" : "hover:bg-background"
          }`}
        >
          {lang.short}
        </button>
      ))}
    </div>
  );
}
