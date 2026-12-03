import { useTranslation } from "react-i18next";
import { Spinner } from "@/components/ui/spinner";

const LoadingScreen = () => {
  const { t } = useTranslation();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-4">
        <Spinner className="size-10 text-primary" />
        <p className="text-xl font-medium text-foreground">{t("loading")}</p>
      </div>
    </div>
  );
};

export default LoadingScreen;
