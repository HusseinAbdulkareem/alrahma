import { useTranslation } from "react-i18next";
import { AlertTriangle, CalendarClock, Package, Plus, TimerOff } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import MedicineFormModal from "@/features/pharmacy/medicines/MedicineFormModal";
import MedicinesTable from "@/features/pharmacy/medicines/MedicinesTable";
import { medicineStatuses } from "./schema";
import { useMedicines } from "./useMedicines";

// كتالوج الأدوية: ما يظهر هنا وهو متوفر وغير منتهٍ هو ما يختاره الطبيب في الوصفة
export default function MedicinesPage() {
  const { t } = useTranslation("pharmacy");
  const page = useMedicines();

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("medicines.title")}
        subtitle={t("medicines.subtitle")}
        action={
          <div className="flex flex-wrap gap-2">
            <Input
              className="w-52"
              placeholder={t("medicines.search")}
              aria-label={t("medicines.search")}
              value={page.search}
              onChange={(e) => page.setSearch(e.target.value)}
            />
            <Select value={page.statusFilter} onValueChange={page.setStatusFilter}>
              <SelectTrigger className="w-44" aria-label={t("medicines.statusLabel")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={page.ALL}>{t("medicines.allStatuses")}</SelectItem>
                {Object.entries(medicineStatuses).map(([value, s]) => (
                  <SelectItem key={value} value={value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={() => page.openForm({})}>
              <Plus className="h-4 w-4 me-1" />
              {t("medicines.add")}
            </Button>
          </div>
        }
      />

      <QueryState query={page.query}>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <StatCard icon={Package} label={t("medicines.stats.total")} value={page.stats?.total} />
          <StatCard icon={AlertTriangle} label={t("medicines.stats.low")} value={page.stats?.low} />
          <StatCard icon={CalendarClock} label={t("medicines.stats.expiring")} value={page.stats?.expiring} />
          <StatCard icon={TimerOff} label={t("medicines.stats.expired")} value={page.stats?.expired} />
        </div>

        <MedicinesTable rows={page.rows} pager={page.pager} onEdit={page.openForm} onToggle={page.toggleActive} />
      </QueryState>

      <MedicineFormModal target={page.target} pending={page.pending} onClose={page.closeForm} onSubmit={page.save} />
    </div>
  );
}
