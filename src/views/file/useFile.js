"use client";

import { useState } from "react";
import { useApi, useFamily } from "@/lib/query";

export function useFile() {
  const familyQuery = useFamily();
  const family = familyQuery.data ?? [];
  const [selected, setSelected] = useState(null);
  const [lab, setLab] = useState(null);

  const patientId = selected ?? family.find((p) => p.relation === "self")?.patientId;
  // دون إبقاء السابق: لا يظهر ملف فرد تحت اسم فرد آخر
  const query = useApi(`patient/file/${patientId}`, undefined, { enabled: !!patientId });

  return {
    familyQuery,
    query,
    family,
    patient: family.find((p) => p.patientId === patientId),
    patientId,
    setPatientId: (id) => {
      setSelected(id);
      setLab(null);
    },
    // ملاحظات الطبيب الداخلية لا يرسلها الخادم أصلًا
    visits: query.data?.visits ?? [],
    prescriptions: query.data?.prescriptions ?? [],
    labs: query.data?.labs ?? [],
    lab,
    setLab,
  };
}
