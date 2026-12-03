import { AlertCircle, RefreshCw, Home } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

function Error({ message, onRetry, showHomeButton = false }) {
  const { t } = useTranslation();
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-4">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>{t("error.title")}</AlertTitle>
          <AlertDescription className="space-y-3">
            <p>{message || t("error.message")}</p>
            <div className="text-xs">
              <p className="mb-1 font-medium">{t("error.causes")}</p>
              <ul className="list-inside list-disc space-y-1">
                <li>{t("error.network")}</li>
                <li>{t("error.server")}</li>
                <li>{t("error.session")}</li>
              </ul>
            </div>
          </AlertDescription>
        </Alert>

        <div className="flex flex-col gap-3 sm:flex-row">
          {onRetry && (
            <Button onClick={onRetry} className="flex-1 gap-2">
              <RefreshCw className="h-4 w-4" />
              {t("actions.retry")}
            </Button>
          )}
          {showHomeButton && (
            <Button
              onClick={() => (window.location.href = "/")}
              className="flex-1 gap-2"
              variant="outline"
            >
              <Home className="h-4 w-4" />
              {t("actions.backHome")}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default Error;
