import { useMemo, useRef, useState } from "react";
import { Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { ageOf, doctorById, labTests } from "@/data";
import { useApp } from "@/lib/store";
import { emptyConsult, emptyItem, validateConsult } from "./schema";

export function useConsult() {
  const { t } = useTranslation();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { tickets, appointments, visits, patientById, finishConsult } = useApp();

  const ticket = tickets.find((x) => String(x.id) === String(id));
  const appt = ticket && appointments.find((a) => a.id === ticket.appointmentId);
  const patient = appt ? patientById(appt.patientId) : null;

  const [form, setForm] = useState(emptyConsult);
  const [errors, setErrors] = useState({});
  const scrollRef = useRef(null);

  const history = useMemo(
    () =>
      patient
        ? visits
            .filter((v) => v.patientId === patient.id)
            .sort((a, b) => b.date.localeCompare(a.date))
            .map((v) => ({ ...v, doctor: doctorById(v.doctorId).name }))
        : [],
    [visits, patient],
  );

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };
  const setItem = (key, name, value) => {
    setForm((prev) => ({ ...prev, items: prev.items.map((i) => (i.key === key ? { ...i, [name]: value } : i)) }));
    setErrors({});
  };
  const addItem = () => setForm((prev) => ({ ...prev, items: [...prev.items, emptyItem()] }));
  const removeItem = (key) =>
    setForm((prev) => ({
      ...prev,
      items: prev.items.length > 1 ? prev.items.filter((i) => i.key !== key) : [emptyItem()],
    }));
  const toggleTest = (serviceId) =>
    setForm((prev) => ({
      ...prev,
      testIds: prev.testIds.includes(serviceId) ? prev.testIds.filter((x) => x !== serviceId) : [...prev.testIds, serviceId],
    }));

  const submit = () => {
    const { data, errors: found } = validateConsult(form);
    if (!data) {
      setErrors(found);
      // التشخيص أول حقل بالأعلى: نرجّع الصفحة له حتى يشوف الطبيب الخطأ
      if (found.diagnosis) scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }
    finishConsult(ticket.id, data);
    const sent = [];
    if (data.items.length) sent.push(t("doctor.consult.toPharmacy", { count: data.items.length }));
    if (data.testIds.length) sent.push(t("doctor.consult.toLab", { count: data.testIds.length }));
    Alert.alert(t("doctor.consult.savedTitle", { patient: patient.name }), sent.join("\n") || undefined, [{ text: t("common.ok") }]);
    router.back();
  };

  return {
    patient,
    age: patient ? ageOf(patient) : null,
    visitType: appt?.visitType,
    history,
    tests: labTests,
    form,
    errors,
    scrollRef,
    setField,
    setItem,
    addItem,
    removeItem,
    toggleTest,
    submit,
    close: () => router.back(),
  };
}
