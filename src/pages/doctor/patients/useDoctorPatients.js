import { useState } from "react";
import { ageFrom } from "@/lib/utils";
import { doctorOptions } from "@/pages/admin/schedules/useSchedules";
import { initialRequests } from "@/pages/lab/requests/useLabRequests";
import { initialPrescriptions } from "@/pages/pharmacy/prescriptions/usePrescriptions";
import { TODAY } from "@/pages/reception/booking/schema";
import { initialPatients } from "@/pages/reception/patients/usePatients";
import { initialTickets } from "@/pages/reception/queue/useQueue";
import { CURRENT_DOCTOR_ID, initialHistory } from "@/pages/doctor/queue/useDoctorQueue";

// الأحدث أول
const byDateDesc = (field) => (a, b) => b[field].localeCompare(a[field]);

// ملف كل مريض تعامل وياه الطبيب الحالي: كشوفات + وصفات + تحاليل
// (تنحذف لما يجهز الباك إند: الباك يرجّع الملف جاهز)
const doctorName = doctorOptions.find((d) => d.id === CURRENT_DOCTOR_ID).name;

const buildFiles = () =>
  initialPatients
    .map((p) => {
      const visits = [...(initialHistory[p.name] ?? [])].sort(byDateDesc("date"));
      const prescriptions = initialPrescriptions
        .filter((x) => x.patient === p.name && x.doctor === doctorName)
        .sort(byDateDesc("issuedAt"));
      const labs = initialRequests
        .filter((x) => x.patient === p.name && x.doctor === doctorName)
        .sort(byDateDesc("requestedAt"));
      const hasTicket = initialTickets.some(
        (t) => t.patient === p.name && t.doctorId === CURRENT_DOCTOR_ID,
      );
      return {
        ...p,
        age: ageFrom(p.birthDate, TODAY),
        visits,
        prescriptions,
        labs,
        lastVisit: visits[0]?.date ?? null,
        hasTicket,
      };
    })
    .filter((f) => f.visits.length || f.prescriptions.length || f.labs.length || f.hasTicket)
    .sort((a, b) => (b.lastVisit ?? "").localeCompare(a.lastVisit ?? ""));

const files = buildFiles();

export function useDoctorPatients() {
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  const term = search.trim();
  const rows = files.filter((f) => f.name.includes(term) || f.phone.includes(term));

  return {
    rows,
    total: files.length,
    search,
    setSearch,
    selected: files.find((f) => f.id === selectedId) ?? null,
    openFile: (file) => setSelectedId(file.id),
    closeFile: () => setSelectedId(null),
  };
}
