import { useState } from "react";
import { auditLog as entries, fileAccess } from "@/data";

const ALL = "all";

export function useAudit() {
  const [actionFilter, setActionFilter] = useState(ALL);
  const [userFilter, setUserFilter] = useState(ALL);
  const [tab, setTab] = useState("operations");
  const [patientSearch, setPatientSearch] = useState("");

  const users = [...new Set(entries.map((e) => e.user))];

  const rows = entries
    .filter((e) => actionFilter === ALL || e.action === actionFilter)
    .filter((e) => userFilter === ALL || e.user === userFilter)
    .sort((a, b) => b.at.localeCompare(a.at));

  const fileRows = fileAccess
    .filter((f) => f.patient.includes(patientSearch.trim()))
    .sort((a, b) => b.at.localeCompare(a.at));

  return {
    tab,
    setTab,
    patientSearch,
    setPatientSearch,
    fileRows,
    ALL,
    actionFilter,
    setActionFilter,
    userFilter,
    setUserFilter,
    users,
    rows,
  };
}
