import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import PageHeader from "@/components/shared/PageHeader";
import DoctorPatientsTable from "@/features/doctor/patients/DoctorPatientsTable";
import PatientFileModal from "@/features/doctor/patients/PatientFileModal";
import { useDoctorPatients } from "./useDoctorPatients";

export default function DoctorPatientsPage() {
  const { t } = useTranslation("doctor");
  const { rows, total, search, setSearch, selected, openFile, closeFile } =
    useDoctorPatients();

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("patients.title")}
        subtitle={t("patients.total", { count: total })}
      />

      <Input
        className="max-w-sm"
        placeholder={t("patients.search")}
        aria-label={t("patients.searchLabel")}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <DoctorPatientsTable rows={rows} onOpen={openFile} />

      <PatientFileModal file={selected} onClose={closeFile} />
    </div>
  );
}
