import { AlertCircle, RefreshCw } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import PageLoader from "@/components/ui-states/PageLoader";
import { errorMessage } from "@/lib/axios";

// يعرض التحميل أو الخطأ إلى أن تصل البيانات
export default function QueryState({ query, children }) {
  const { t } = useTranslation();

  if (query.data !== undefined) return children;
  if (!query.isError) return <PageLoader />;

  return (
    <div className="space-y-3">
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>{t("error.title")}</AlertTitle>
        <AlertDescription>{errorMessage(query.error)}</AlertDescription>
      </Alert>
      <Button variant="outline" onClick={() => query.refetch()}>
        <RefreshCw className="h-4 w-4 me-2" />
        {t("actions.retry")}
      </Button>
    </div>
  );
}
