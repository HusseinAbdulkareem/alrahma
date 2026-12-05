import { useApp } from "@/lib/store";
import { useLanguage } from "@/lib/useLanguage";

export function useDoctorAccount() {
  const { doctor, signOut } = useApp();
  const { lang, selectLanguage } = useLanguage();
  return { doctor, lang, selectLanguage, logout: () => signOut() };
}
