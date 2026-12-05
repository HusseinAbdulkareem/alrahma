import { Alert, DevSettings } from "react-native";
import { useTranslation } from "react-i18next";
import { useApp } from "@/lib/store";

// تغيير اللغة (يشترك فيه حساب المريض وحساب الطبيب)
export function useLanguage() {
  const { t } = useTranslation();
  const { lang, changeLanguage } = useApp();

  const selectLanguage = async (next) => {
    if (next === lang) return;
    const needsRestart = await changeLanguage(next);
    if (!needsRestart) return;
    // اتجاه الواجهة يتغير بعد إعادة التحميل
    if (__DEV__) DevSettings.reload();
    else Alert.alert(t("account.restartTitle"), t("account.restartMsg"), [{ text: t("common.ok") }]);
  };

  return { lang, selectLanguage };
}
