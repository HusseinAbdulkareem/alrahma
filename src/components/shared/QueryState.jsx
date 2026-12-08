"use client";

import { RefreshCw, TriangleAlert } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import EmptyCard from "@/components/shared/EmptyCard";
import PageLoader from "@/components/ui-states/PageLoader";

// يعرض التحميل أو الخطأ إلى أن تصل البيانات. children دالة حتى لا تُقرأ البيانات قبل وصولها
export default function QueryState({ queries, children }) {
  const { t } = useTranslation();
  const list = [queries].flat();

  if (list.every((q) => q.data !== undefined)) return children();

  const failed = list.find((q) => q.isError && q.data === undefined);
  if (!failed) return <PageLoader />;

  return (
    <div className="space-y-3">
      <EmptyCard icon={TriangleAlert} title={failed.error.message} />
      <Button variant="outline" className="w-full" onClick={() => list.forEach((q) => q.refetch())}>
        <RefreshCw />
        {t("common.retry")}
      </Button>
    </div>
  );
}
