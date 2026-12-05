import { useMemo, useState } from "react";
import { doctorById, policies, serviceById } from "@/data";
import { addDays } from "@/lib/dates";
import { useApp } from "@/lib/store";

export function useFile() {
  const { holder, patientById, visits, prescriptions, labRequests } = useApp();
  const [patientId, setPatientId] = useState(holder.id);
  const [tab, setTab] = useState("visits");

  const data = useMemo(() => {
    const sortDesc = (a, b) => (b.date ?? b.issuedAt ?? b.requestedAt).localeCompare(a.date ?? a.issuedAt ?? a.requestedAt);
    return {
      // ملاحظات الطبيب الداخلية ما تظهر للمريض: نعرض التشخيص فقط
      visits: visits
        .filter((v) => v.patientId === patientId)
        .sort(sortDesc)
        .map((v) => ({ id: v.id, date: v.date, diagnosis: v.diagnosis, doctor: doctorById(v.doctorId).name })),
      prescriptions: prescriptions
        .filter((p) => p.patientId === patientId)
        .sort(sortDesc)
        .map((p) => ({
          ...p,
          doctor: doctorById(p.doctorId).name,
          validUntil: addDays(p.issuedAt.slice(0, 10), policies.prescriptionValidityDays),
        })),
      labs: labRequests
        .filter((l) => l.patientId === patientId)
        .sort(sortDesc)
        .map((l) => ({ ...l, test: serviceById(l.serviceId), doctor: doctorById(l.doctorId).name })),
    };
  }, [patientId, visits, prescriptions, labRequests]);

  return { patientId, setPatientId, tab, setTab, patient: patientById(patientId), ...data };
}
