import i18n from "@/i18n";
import { useState } from "react";
import { toast } from "sonner";
import { doctorOptions } from "@/pages/admin/schedules/useSchedules";
import { TODAY } from "@/pages/reception/booking/schema";
import { initialPatients } from "@/pages/reception/patients/usePatients";
import { EXTERNAL_DOCTOR } from "./schema";

// الدمي داتا (تنحذف لما يجهز الباك إند)
// المختبر يشوف طلب التحليل بس: ما أكو تشخيص ولا ملف طبي
const CURRENT_USER = "فني المختبر";

export const tests = {
  sugar: { name: "تحليل سكر", kind: "number", unit: "mg/dL", min: 70, max: 140 },
  cbc: { name: "تحليل دم شامل (CBC)", kind: "file" },
  kidney: { name: "وظائف الكلى (كرياتينين)", kind: "number", unit: "mg/dL", min: 0.6, max: 1.3 },
  chest: { name: "أشعة سينية - صدر", kind: "file" },
};

export const initialRequests = [
  { id: 1, patient: "محمد جاسم", gender: "male", age: 45, test: tests.sugar, doctor: "د. أحمد الكربلائي", requestedAt: "2026-12-02T08:40", status: "pending", result: null, history: [] },
  { id: 2, patient: "زينب كاظم", gender: "female", age: 32, test: tests.cbc, doctor: "د. سارة الحسيني", requestedAt: "2026-12-02T08:55", status: "pending", result: null, history: [] },
  { id: 3, patient: "علي حسن", gender: "male", age: 58, test: tests.sugar, doctor: "د. علي الموسوي", requestedAt: "2026-12-02T09:10", status: "draft", result: { value: "182", fileName: "" }, history: [] },
  { id: 4, patient: "فاطمة حسن", gender: "female", age: 27, test: tests.kidney, doctor: "د. سارة الحسيني", requestedAt: "2026-12-01T15:30", status: "confirmed", result: { value: "0.9", fileName: "" }, history: [] },
  { id: 5, patient: "حسين علي", gender: "male", age: 39, test: tests.chest, doctor: "د. أحمد الكربلائي", requestedAt: "2026-12-01T11:20", status: "confirmed", result: { value: "", fileName: "chest-xray.jpg" }, history: [] },
  {
    id: 6, patient: "سارة محمود", gender: "female", age: 64, test: tests.sugar, doctor: "د. علي الموسوي", requestedAt: "2026-12-01T09:30", status: "confirmed", result: { value: "126", fileName: "" },
    history: [{ previous: "162 mg/dL", by: CURRENT_USER, at: "2026-12-01T10:20", reason: "خطأ بقراءة الجهاز" }],
  },
];

const ALL = "all";

const ageOf = (birthDate) => {
  const [y, m, d] = birthDate.split("-").map(Number);
  const [ty, tm, td] = TODAY.split("-").map(Number);
  return ty - y - (tm < m || (tm === m && td < d) ? 1 : 0);
};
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
  const [requests, setRequests] = useState(initialRequests);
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
    const patient = initialPatients.find((p) => p.id === Number(patientId));
    const doctor = doctorOptions.find((d) => d.id === Number(doctorId));
    setRequests((prev) => [
      {
        id: Date.now(),
        patient: patient.name,
        gender: patient.gender,
        age: ageOf(patient.birthDate),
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
    patients: initialPatients,
    doctors: doctorOptions,
    testOptions: Object.entries(tests).map(([key, t]) => ({ key, name: t.name })),

    confirmTarget,
    confirmResult,
    cancelConfirm,
    markConfirmed,
  };
}
