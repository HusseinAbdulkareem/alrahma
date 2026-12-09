import { Alert, DevSettings } from "react-native";
import { useTranslation } from "react-i18next";
import { useApp } from "@/lib/store";

export function useLanguage() {
  const { t } = useTranslation();
  const { lang, changeLanguage } = useApp();

  const selectLanguage = async (next) => {
    if (next === lang) return;
    const needsRestart = await changeLanguage(next);
    if (!needsRestart) return;
    if (__DEV__) DevSettings.reload();
    else Alert.alert(t("account.restartTitle"), t("account.restartMsg"), [{ text: t("common.ok") }]);
  };

  return { lang, selectLanguage };
}
