import { useTranslation } from "react-i18next";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { LANGUAGES } from "@/i18n";

export default function LanguageSwitcher() {
  const { i18n, t } = useTranslation();

  return (
    <ToggleGroup
      type="single"
      variant="outline"
      size="sm"
      aria-label={t("language")}
      value={i18n.language}
      onValueChange={(code) => code && i18n.changeLanguage(code)}
    >
      {Object.entries(LANGUAGES).map(([code, lang]) => (
        <ToggleGroupItem key={code} value={code} title={lang.label} aria-label={lang.label}>
          {lang.short}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
