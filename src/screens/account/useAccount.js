import { Alert } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useApp } from "@/lib/store";
import { useLanguage } from "@/lib/useLanguage";

export function useAccount() {
  const { t } = useTranslation();
  const router = useRouter();
  const { lang, selectLanguage } = useLanguage();
  const { signOut, notifyOn, setNotifyOn, holder, family, removeFamilyMember, deleteAccount } = useApp();

  // الشاشات المحمية تنفصل تلقائيًا وترجع لصفحة الدخول
  const logout = () => signOut();

  const addMember = () => router.push("/family/new");

  // إزالة فرد: يختفي من الحساب لكن ملفه الطبي يبقى عند المجمع
  const confirmRemove = (member) => {
    Alert.alert(t("account.removeTitle", { name: member.patient.name }), t("account.removeMsg"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("account.remove"),
        style: "destructive",
        onPress: () => {
          const result = removeFamilyMember(member.patientId);
          if (result.error) Alert.alert(t("account.removeBlockedTitle"), t("account.removeBlocked"), [{ text: t("common.ok") }]);
        },
      },
    ]);
  };

  // حذف الحساب: الملف الطبي ما ينمسح
  const confirmDelete = () => {
    Alert.alert(t("account.deleteTitle"), t("account.deleteMsg"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("account.deleteConfirm"),
        style: "destructive",
        onPress: () => {
          deleteAccount();
        },
      },
    ]);
  };

  return { lang, selectLanguage, notifyOn, setNotifyOn, logout, holder, family, addMember, confirmRemove, confirmDelete };
}
