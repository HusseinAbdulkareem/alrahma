import { useTranslation } from "react-i18next";
import { Calculator, FileText, Wallet } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import PageHeader from "@/components/shared/PageHeader";
import StatCard from "@/components/shared/StatCard";
import QueryState from "@/components/shared/QueryState";
import PharmacySalesTable from "@/features/accountant/pharmacy/PharmacySalesTable";
import { formatIQD } from "@/lib/utils";
import { usePharmacyAccounts } from "./usePharmacyAccounts";

// تسجّل الصيدلية مبيعاتها بنفسها عند الصرف، وهذه الصفحة للاطلاع فقط (المحاسب والمدير)
export default function PharmacyAccountsPage() {
  const { t } = useTranslation("accountant");
  const page = usePharmacyAccounts();

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("pharmacy.title")}
        subtitle={t("pharmacy.subtitle")}
        action={
          <Select value={page.month} onValueChange={page.setMonth}>
            <SelectTrigger className="w-48" aria-label={t("pharmacy.month")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {page.months.map((m) => (
                <SelectItem key={m.value} value={m.value}>
                  {m.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      <QueryState query={page.query}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <StatCard icon={Wallet} label={t("pharmacy.stats.sales")} value={formatIQD(page.stats?.sales ?? 0)} />
            <StatCard icon={FileText} label={t("pharmacy.stats.prescriptions")} value={page.stats?.prescriptions ?? 0} />
            <StatCard icon={Calculator} label={t("pharmacy.stats.average")} value={formatIQD(page.stats?.average ?? 0)} />
          </div>

          {page.stats?.unpriced > 0 && (
            <p className="text-sm text-muted-foreground">
              {t("pharmacy.unpricedNote", { count: page.stats.unpriced })}
            </p>
          )}

          <Input
            className="max-w-sm"
            placeholder={t("pharmacy.search")}
            aria-label={t("pharmacy.search")}
            value={page.search}
            onChange={(e) => page.setSearch(e.target.value)}
          />

          <PharmacySalesTable rows={page.rows} pager={page.pager} />
        </div>
      </QueryState>
    </div>
  );
}
