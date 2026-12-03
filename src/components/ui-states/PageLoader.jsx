import { useTranslation } from "react-i18next";
import logo from "@/assets/logo.png";

// شاشة تحميل بهوية المجمع: شعار نابض + شريط تقدم + نص
export default function PageLoader({ fullScreen = false }) {
  const { t } = useTranslation();
  return (
    <div
      role="status"
      aria-live="polite"
      className={
        fullScreen
          ? "fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-background animate-in fade-in duration-300"
          : "flex min-h-[65vh] flex-col items-center justify-center gap-6 animate-in fade-in duration-300"
      }
    >
      <div className="relative flex size-28 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-primary/15 [animation-duration:1.8s]" />
        <span className="absolute inset-0 rounded-full bg-primary/10" />
        <img
          src={logo}
          alt=""
          className="relative size-24 rounded-full shadow-lg shadow-primary/20"
        />
      </div>

      <p className="text-sm font-medium text-muted-foreground">{t("loading")}</p>

      <div
        dir="ltr"
        className="relative h-1.5 w-44 overflow-hidden rounded-full bg-primary/15"
      >
        <span className="absolute inset-y-0 start-0 w-2/5 animate-loading-bar rounded-full bg-primary" />
      </div>
    </div>
  );
}
