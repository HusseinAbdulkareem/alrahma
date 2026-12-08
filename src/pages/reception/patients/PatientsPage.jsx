import { useTranslation } from "react-i18next";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import PageHeader from "@/components/shared/PageHeader";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import QueryState from "@/components/shared/QueryState";
import PatientsTable from "@/features/reception/patients/PatientsTable";
import PatientFormModal from "@/features/reception/patients/PatientFormModal";
import { usePatients } from "./usePatients";

export default function PatientsPage() {
  const { t } = useTranslation("reception");
  const page = usePatients();

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("patients.title")}
        subtitle={t("patients.total", { count: page.total })}
        action={
          <Button onClick={page.openAdd}>
            <UserPlus className="h-4 w-4 me-2" />
            {t("patients.add")}
          </Button>
        }
      />

      <Input
        className="max-w-sm"
        placeholder={t("patients.search")}
        aria-label={t("patients.searchLabel")}
        value={page.search}
        onChange={(e) => page.setSearch(e.target.value)}
      />

      <QueryState query={page.query}>
        <PatientsTable
          patients={page.patients}
          pager={page.pager}
          onEdit={page.openEdit}
          onUnlink={page.confirmUnlink}
        />
      </QueryState>

      <PatientFormModal
        open={page.formOpen}
        patient={page.editTarget}
        pending={page.pending}
        onClose={page.closeForm}
        onSubmit={page.savePatient}
      />

      <ConfirmDialog
        open={!!page.unlinkTarget}
        title={t("patients.unlink.title")}
        description={t("patients.unlink.description", { patient: page.unlinkTarget?.name ?? "" })}
        confirmLabel={t("patients.unlink.confirm")}
        onConfirm={page.unlink}
        onCancel={page.cancelUnlink}
      />
    </div>
  );
}
