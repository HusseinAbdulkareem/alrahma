import { Alert } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { api } from "@/lib/api";
import { useAction, useFamily } from "@/lib/query";
import { clearSession, setNotifyOn, useSession } from "@/lib/session";
import { useLanguage } from "@/lib/useLanguage";
import { toast } from "@/lib/toast";

export function useAccount() {
  const { t } = useTranslation();
  const router = useRouter();
  const { lang, selectLanguage } = useLanguage();
  const { notifyOn } = useSession();
  const query = useFamily();
  const { run } = useAction();
  const family = query.data ?? [];

  const logout = () => {
    api("auth/logout", { method: "POST" })
      .catch(() => {})
      .finally(clearSession);
  };

  const confirmRemove = (member) =>
    Alert.alert(t("account.removeTitle", { name: member.name }), t("account.removeMsg"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("account.remove"),
        style: "destructive",
        onPress: () =>
          run({
            method: "DELETE",
            path: `patient/family/${member.patientId}`,
            done: () => toast.success(t("account.removedToast")),
          }),
      },
    ]);

  const confirmDelete = () =>
    Alert.alert(t("account.deleteTitle"), t("account.deleteMsg"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("account.deleteConfirm"),
        style: "destructive",
        onPress: () => run({ method: "DELETE", path: "patient/account", done: clearSession }),
      },
    ]);

  return {
    query,
    lang,
    selectLanguage,
    notifyOn,
    setNotifyOn,
    logout,
    holder: family.find((p) => p.relation === "self"),
    family,
    addMember: () => router.push("/family/new"),
    confirmRemove,
    confirmDelete,
  };
}
