import { useTranslation } from "react-i18next";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

// شريط التنقل بين صفحات الجدول (يختفي إذا كانت صفحة واحدة)
export default function TablePagination({ pager }) {
  const { t } = useTranslation();
  if (pager.pages <= 1) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3">
      <span className="text-sm text-muted-foreground">
        {t("pagination.summary", { from: pager.from, to: pager.to, total: pager.total })}
      </span>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={pager.page === 1}
          onClick={() => pager.setPage(pager.page - 1)}
        >
          <ChevronRight className="h-4 w-4 me-1 rtl:rotate-0 ltr:rotate-180" />
          {t("pagination.prev")}
        </Button>
        <span className="text-sm font-medium">
          {t("pagination.page", { page: pager.page, pages: pager.pages })}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={pager.page === pager.pages}
          onClick={() => pager.setPage(pager.page + 1)}
        >
          {t("pagination.next")}
          <ChevronLeft className="h-4 w-4 ms-1 rtl:rotate-0 ltr:rotate-180" />
        </Button>
      </div>
    </div>
  );
}
