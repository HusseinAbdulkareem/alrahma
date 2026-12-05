import { useMemo, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ageOf, doctorById, policies, serviceById } from "@/data";
import { addDays } from "@/lib/dates";
import { useApp } from "@/lib/store";

// ملف المريض من جهة الطبيب: يشوف كل الكشوفات (حتى من أطباء ثانيين) وملاحظاته الداخلية
export function usePatientFile() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { visits, prescriptions, labRequests, patientById } = useApp();
  const [tab, setTab] = useState("visits");

  const patient = patientById(Number(id));
  const sorted = (rows, field) => [...rows].sort((a, b) => b[field].localeCompare(a[field]));

  const data = useMemo(() => {
    const own = (rows) => rows.filter((r) => r.patientId === Number(id));
    return {
      visits: sorted(own(visits), "date").map((v) => ({ ...v, doctor: doctorById(v.doctorId).name })),
      prescriptions: sorted(own(prescriptions), "issuedAt").map((p) => ({
        ...p,
        doctor: doctorById(p.doctorId).name,
        validUntil: addDays(p.issuedAt.slice(0, 10), policies.prescriptionValidityDays),
      })),
      labs: sorted(own(labRequests), "requestedAt").map((l) => ({ ...l, test: serviceById(l.serviceId) })),
    };
  }, [id, visits, prescriptions, labRequests]);

  return { patient, age: patient ? ageOf(patient) : null, tab, setTab, back: () => router.back(), ...data };
}
