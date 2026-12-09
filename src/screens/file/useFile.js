import { useState } from "react";
import { useRouter } from "expo-router";
import { useApi, useFamily } from "@/lib/query";

export function useFile() {
  const router = useRouter();
  const familyQuery = useFamily();
  const family = familyQuery.data ?? [];
  const [selected, setSelected] = useState(null);
  const [tab, setTab] = useState("visits");

  const patientId = selected ?? family.find((p) => p.relation === "self")?.patientId;
  const query = useApi(`patient/file/${patientId}`, undefined, { enabled: !!patientId });

  return {
    familyQuery,
    query,
    family,
    patient: family.find((p) => p.patientId === patientId),
    patientId,
    setPatientId: setSelected,
    tab,
    setTab,
    visits: query.data?.visits ?? [],
    prescriptions: query.data?.prescriptions ?? [],
    labs: query.data?.labs ?? [],
    openLab: (lab) => router.push(`/lab/${patientId}/${lab.id}`),
  };
}
