import i18n from "@/i18n";
import { useState } from "react";
import { toast } from "sonner";
import {
  TODAY,
  ageOfPatient,
  doctorById,
  doctors,
  labRequests as seedRequests,
  patients,
  staffNameByRole,
  tests,
} from "@/data";
import { EXTERNAL_DOCTOR } from "./schema";

// المختبر يشوف طلب التحليل بس: ما أكو تشخيص ولا ملف طبي
const CURRENT_USER = staffNameByRole("lab");

// الأعمار والأسماء تجي من جدول المرضى (مو مكتوبة هنا)


const ALL = "all";

const nowTime = () => new Date().toTimeString().slice(0, 5);

export const formatResult = (request) => {
  if (!request.result) return "";
  return request.test.kind === "number"
    ? `${request.result.value} ${request.test.unit}`
    : request.result.fileName;
};

export const isAbnormal = (request) =>
  request.test.kind === "number" &&
  !!request.result &&
  (Number(request.result.value) < request.test.min ||
    Number(request.result.value) > request.test.max);

export function useLabRequests() {
  const [requests, setRequests] = useState(seedRequests);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(ALL);
  const [resultTarget, setResultTarget] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [newOpen, setNewOpen] = useState(false);

  const rows = requests
    .filter((r) => r.patient.includes(search.trim()))
    .filter((r) => statusFilter === ALL || r.status === statusFilter)
    .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt));

  const count = (status) => requests.filter((r) => r.status === status).length;
  const stats = {
    pending: count("pending"),
    draft: count("draft"),
    confirmed: count("confirmed"),
  };

  const update = (id, changes) =>
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, ...changes } : r)));

  // ── إدخال / تعديل نتيجة ───────────────────────
  const openResult = (request) => setResultTarget(request);
  const closeResult = () => setResultTarget(null);

  const saveResult = ({ value, fileName, reason }) => {
    const request = resultTarget;
    const isEdit = request.status !== "pending";
    const result = { value: String(value), fileName };
    update(request.id, {
      result,
      // أي تعديل بعد التأكيد يرجع النتيجة للمراجعة، إلا إذا كانت مؤكدة وانعدلت (تبقى مؤكدة)
      status: isEdit ? request.status : "draft",
      history: isEdit
        ? [
            ...request.history,
            {
              previous: formatResult(request),
              by: CURRENT_USER,
              at: `${TODAY}T${nowTime()}`,
              reason,
            },
          ]
        : request.history,
    });
    setResultTarget(null);
    toast.success(isEdit ? i18n.t("lab:requests.toast.updated") : i18n.t("lab:requests.toast.saved"));
  };

  // ── طلب جديد من المختبر نفسه ───────────────────
  const openNew = () => setNewOpen(true);
  const closeNew = () => setNewOpen(false);
  const saveNew = ({ patientId, testKey, doctorId }) => {
    const patient = patients.find((p) => p.id === Number(patientId));
    const doctor = doctorById(doctorId);
    setRequests((prev) => [
      {
        id: Date.now(),
        patient: patient.name,
        gender: patient.gender,
        age: ageOfPatient(patient),
        test: tests[testKey],
        doctor: doctorId === EXTERNAL_DOCTOR ? i18n.t("lab:requests.external") : doctor.name,
        requestedAt: `${TODAY}T${nowTime()}`,
        status: "pending",
        result: null,
        history: [],
      },
      ...prev,
    ]);
    setNewOpen(false);
    toast.success(i18n.t("lab:requests.toast.added"));
  };

  // ── تأكيد (بعدها تظهر للطبيب والمريض) ──────────
  const confirmResult = (request) => setConfirmTarget(request);
  const cancelConfirm = () => setConfirmTarget(null);
  const markConfirmed = () => {
    update(confirmTarget.id, { status: "confirmed" });
    setConfirmTarget(null);
    toast.success(i18n.t("lab:requests.toast.confirmed"));
  };

  return {
    ALL,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    stats,
    rows,

    resultTarget,
    openResult,
    closeResult,
    saveResult,

    newOpen,
    openNew,
    closeNew,
    saveNew,
    patients,
    doctors,
    testOptions: Object.entries(tests).map(([key, t]) => ({ key, name: t.name })),

    confirmTarget,
    confirmResult,
    cancelConfirm,
    markConfirmed,
  };
}
