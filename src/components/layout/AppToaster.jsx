import { Toaster } from "sonner";
import { useTranslation } from "react-i18next";

export default function AppToaster() {
  const { i18n } = useTranslation();
  return <Toaster position="top-center" richColors dir={i18n.dir()} />;
}
