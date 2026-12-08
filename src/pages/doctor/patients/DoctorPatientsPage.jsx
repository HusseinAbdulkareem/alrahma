import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import PageHeader from "@/components/shared/PageHeader";
import QueryState from "@/components/shared/QueryState";
import DoctorPatientsTable from "@/features/doctor/patients/DoctorPatientsTable";
import PatientFileModal from "@/features/doctor/patients/PatientFileModal";
import { useDoctorPatients } from "./useDoctorPatients";

export default function DoctorPatientsPage() {
  const { t } = useTranslation("doctor");
  const page = useDoctorPatients();

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("patients.title")}
        subtitle={t("patients.total", { count: page.total })}
      />

      <Input
        className="max-w-sm"
        placeholder={t("patients.search")}
        aria-label={t("patients.searchLabel")}
        value={page.search}
        onChange={(e) => page.setSearch(e.target.value)}
      />

      <QueryState query={page.query}>
        <DoctorPatientsTable rows={page.rows} pager={page.pager} onOpen={page.openFile} />
      </QueryState>

      <PatientFileModal patient={page.selected} onClose={page.closeFile} />
    </div>
  );
}
