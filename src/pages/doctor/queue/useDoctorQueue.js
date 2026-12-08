import { useCallback, useContext, useRef, useState } from "react";
import { toast } from "sonner";
import i18n from "@/i18n";
import { Context } from "@/hooks/Context";
import { useAction, useApi } from "@/lib/query";

export function useDoctorQueue() {
  const { user } = useContext(Context);
  const [consultId, setConsultId] = useState(null);
  const [filePatient, setFilePatient] = useState(null);
  // ما كُتب في الكشف يبقى في الذاكرة عند إغلاق النافذة للمتابعة لاحقاً
  const drafts = useRef({});
  const { run, pending } = useAction();

  const query = useApi("doctor/queue", undefined, { refetchInterval: 15000 });
  const tests = useApi("doctor/tests", undefined, { staleTime: 5 * 60000 }).data ?? [];
  const rows = query.data?.rows ?? [];
  const target = rows.find((r) => r.appointmentId === consultId && r.status !== "done") ?? null;

  const history = useApi(`doctor/patients/${target?.patientId}`, undefined, { enabled: !!target }).data?.visits;

  const saveDraft = useCallback(
    (form) => {
      drafts.current[consultId] = form;
    },
    [consultId],
  );

  // يبدأ الكشف (واحد فقط في الوقت نفسه) ثم يفتح نافذته
  const startConsult = (row) =>
    run({
      url: `doctor/queue/${row.appointmentId}/start`,
      done: () => setConsultId(row.appointmentId),
    });

  const finishConsult = ({ testKeys, items, ...data }) =>
    run({
      url: `doctor/queue/${target.appointmentId}/finish`,
      body: { ...data, items, serviceIds: testKeys.map(Number) },
      done: () => {
        delete drafts.current[target.appointmentId];
        setConsultId(null);
        if (items.length) toast.info(i18n.t("doctor:toast.toPharmacy", { count: items.length }));
        if (testKeys.length) toast.info(i18n.t("doctor:toast.toLab", { count: testKeys.length }));
      },
    });

  return {
    doctor: user,
    query,
    rows,
    counts: query.data?.counts,
    hasActive: rows.some((r) => r.status === "inConsult"),
    pending,
    startConsult,
    openConsult: (row) => setConsultId(row.appointmentId),
    target,
    closeConsult: () => setConsultId(null),
    finishConsult,
    draft: drafts.current[consultId],
    saveDraft,
    history,
    tests,
    filePatient,
    openFile: (row) =>
      setFilePatient({ id: row.patientId, name: row.patient, gender: row.gender, age: row.age }),
    closeFile: () => setFilePatient(null),
  };
}
