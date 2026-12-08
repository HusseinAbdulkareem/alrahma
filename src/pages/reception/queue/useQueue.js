import { useState } from "react";
import { useAction, useApi, useClinicDoctors } from "@/lib/query";

const ALL = "all";

export function useQueue() {
  const [doctorFilter, setDoctorFilter] = useState(ALL);
  const [walkInOpen, setWalkInOpen] = useState(false);
  const [noShowTarget, setNoShowTarget] = useState(null);
  const [undoTarget, setUndoTarget] = useState(null);
  const doctors = useClinicDoctors();
  const { run, pending } = useAction();

  // الترتيب والأدوار والأعداد تأتي من الخادم، ويتجدد الطابور تلقائياً
  const query = useApi(
    "reception/queue",
    doctorFilter === ALL ? undefined : { doctorId: doctorFilter },
    { list: true, refetchInterval: 15000 },
  );

  const act = (row, action) => run({ url: `reception/queue/${row.appointmentId}/${action}` });

  return {
    ALL,
    query,
    doctors,
    doctorFilter,
    setDoctorFilter,
    rows: query.data?.rows ?? [],
    counts: query.data?.counts,
    pending,

    checkIn: (row) => act(row, "check-in"),

    noShowTarget,
    confirmNoShow: setNoShowTarget,
    cancelNoShow: () => setNoShowTarget(null),
    markNoShow: () => {
      act(noShowTarget, "no-show");
      setNoShowTarget(null);
    },

    undoTarget,
    confirmUndo: setUndoTarget,
    cancelUndo: () => setUndoTarget(null),
    undo: () => {
      act(undoTarget, "undo");
      setUndoTarget(null);
    },

    walkInOpen,
    openWalkIn: () => setWalkInOpen(true),
    closeWalkIn: () => setWalkInOpen(false),
    saveWalkIn: (data) =>
      run({ url: "reception/queue/walk-in", body: data, done: () => setWalkInOpen(false) }),
  };
}
