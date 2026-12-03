import { useTranslation } from "react-i18next";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import PageHeader from "@/components/shared/PageHeader";
import PatientsTable from "@/features/reception/patients/PatientsTable";
import PatientFormModal from "@/features/reception/patients/PatientFormModal";
import { usePatients } from "./usePatients";

export default function PatientsPage() {
  const { t } = useTranslation("reception");
  const {
    patients,
    total,
    search,
    setSearch,
    others,
    formOpen,
    editTarget,
    openAdd,
    openEdit,
    closeForm,
    savePatient,
  } = usePatients();

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("patients.title")}
        subtitle={t("patients.total", { count: total })}
        action={
          <Button onClick={openAdd}>
            <UserPlus className="h-4 w-4 me-2" />
            {t("patients.add")}
          </Button>
        }
      />

      <Input
        className="max-w-sm"
        placeholder={t("patients.search")}
        aria-label={t("patients.searchLabel")}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <PatientsTable patients={patients} onEdit={openEdit} />

      <PatientFormModal
        open={formOpen}
        patient={editTarget}
        others={others}
        onClose={closeForm}
        onSubmit={savePatient}
      />
    </div>
  );
}
