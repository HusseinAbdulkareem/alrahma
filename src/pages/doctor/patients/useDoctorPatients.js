import { useState } from "react";
import {
  ageOfPatient,
  initialTickets,
  labRequests,
  patients,
  prescriptions,
  visits,
} from "@/data";
import { CURRENT_DOCTOR_ID } from "@/pages/doctor/queue/useDoctorQueue";

// الأحدث أول
const byDateDesc = (field) => (a, b) => b[field].localeCompare(a[field]);

// ملف كل مريض تعامل وياه الطبيب الحالي (كشف أو موعد اليوم): كشوفات + وصفات + تحاليل
// الملف الطبي للمجمع كله، فيشوف الطبيب كل كشوفات المريض حتى من أطباء ثانيين
// (تنحذف لما يجهز الباك إند: الباك يرجّع الملف جاهز)
const buildFiles = () =>
  patients
    .map((p) => {
      const own = (rows) => rows.filter((r) => r.patientId === p.id);
      const patientVisits = own(visits).sort(byDateDesc("date"));
      return {
        ...p,
        age: ageOfPatient(p),
        visits: patientVisits,
        prescriptions: own(prescriptions).sort(byDateDesc("issuedAt")),
        labs: own(labRequests).sort(byDateDesc("requestedAt")),
        lastVisit: patientVisits[0]?.date ?? null,
        isMine:
          patientVisits.some((v) => v.doctorId === CURRENT_DOCTOR_ID) ||
          initialTickets.some(
            (t) => t.patientId === p.id && t.doctorId === CURRENT_DOCTOR_ID,
          ),
      };
    })
    .filter((f) => f.isMine)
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
