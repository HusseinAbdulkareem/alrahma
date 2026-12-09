import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DevSettings, I18nManager } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import i18n from "@/i18n";
import {
  accountHolder as demoHolder,
  allAppointments,
  allPatients,
  doctorByPhone,
  initialPeople,
  labRequests as seedLabRequests,
  MAX_PATIENT_ID,
  NOW_TIME,
  notificationsSeed,
  prescriptions as seedPrescriptions,
  TODAY,
  tickets as seedTickets,
  visits as seedVisits,
} from "@/data";
import { isActive } from "@/lib/appointments";

const AppContext = createContext(null);
const LANG_KEY = "alrahma.lang";
const DIR_KEY = "alrahma.dir";

const norm = (s) => s.trim().replace(/\s+/g, " ");

const sameAs = (a, b) => norm(a.name) === norm(b.name) && a.birthDate === b.birthDate;

export function AppProvider({ children }) {
  const [accounts, setAccounts] = useState({ [demoHolder.phone]: initialPeople });
  const [phone, setPhone] = useState(null);
  const [lang, setLangState] = useState("ar");
  const [appointments, setAppointments] = useState(allAppointments);
  const [notifications, setNotifications] = useState(notificationsSeed);
  const [notifyOn, setNotifyOn] = useState(true);
  const [tickets, setTickets] = useState(seedTickets);
  const [visits, setVisits] = useState(seedVisits);
  const [prescriptions, setPrescriptions] = useState(seedPrescriptions);
  const [labRequests, setLabRequests] = useState(seedLabRequests);

  const signedIn = phone !== null;
  const doctor = phone ? doctorByPhone(phone) ?? null : null;
  const role = !signedIn ? null : doctor ? "doctor" : "patient";
  const people = useMemo(() => (phone ? accounts[phone] ?? [] : []), [accounts, phone]);
  const holder = people.find((p) => p.relation === "self") ?? null;
  const family = useMemo(
    () => people.map((p) => ({ patientId: p.id, relation: p.relation, patient: p })),
    [people],
  );

  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem(LANG_KEY);
      const next = saved ?? "ar";
      if (next !== i18n.language) {
        await i18n.changeLanguage(next);
        setLangState(next);
      }
      const needRTL = next === "ar";
      if (needRTL === I18nManager.isRTL) return;
      I18nManager.allowRTL(needRTL);
      I18nManager.forceRTL(needRTL);
      const tried = await AsyncStorage.getItem(DIR_KEY);
      if (tried === String(needRTL)) return;
      await AsyncStorage.setItem(DIR_KEY, String(needRTL));
      if (__DEV__) DevSettings.reload();
    })().catch(() => {});
  }, []);

  const changeLanguage = useCallback(async (next) => {
    await i18n.changeLanguage(next);
    setLangState(next);
    AsyncStorage.setItem(LANG_KEY, next).catch(() => {});
    const needRTL = next === "ar";
    if (needRTL !== I18nManager.isRTL) {
      I18nManager.allowRTL(needRTL);
      I18nManager.forceRTL(needRTL);
      return true;
    }
    return false;
  }, []);

  const hasAccount = useCallback((number) => number in accounts || !!doctorByPhone(number), [accounts]);

  const signIn = useCallback(
    (number) => {
      if (!(number in accounts) && !doctorByPhone(number)) return false;
      setPhone(number);
      return true;
    },
    [accounts],
  );

  const signOut = useCallback(() => setPhone(null), []);

  const nextPatientId = useCallback(() => {
    const ids = [MAX_PATIENT_ID, ...Object.values(accounts).flat().map((p) => p.id)];
    return Math.max(...ids) + 1;
  }, [accounts]);

  const existsAtClinic = useCallback(
    (person) => [...allPatients, ...Object.values(accounts).flat()].some((p) => sameAs(p, person)),
    [accounts],
  );

  const register = useCallback(
    ({ phone: number, name, gender, birthDate }) => {
      if (existsAtClinic({ name, birthDate })) return { error: "duplicate" };
      const self = { id: nextPatientId(), name: norm(name), gender, birthDate, phone: number, noShowCount: 0, relation: "self" };
      setAccounts((prev) => ({ ...prev, [number]: [self] }));
      setPhone(number);
      return { ok: true };
    },
    [existsAtClinic, nextPatientId],
  );

  const deleteAccount = useCallback(() => {
    setAccounts((prev) => {
      const { [phone]: _removed, ...rest } = prev;
      return rest;
    });
    setPhone(null);
  }, [phone]);

  const addFamilyMember = useCallback(
    ({ name, gender, birthDate, relation }) => {
      if (existsAtClinic({ name, birthDate })) return { error: "duplicate" };
      const member = { id: nextPatientId(), name: norm(name), gender, birthDate, noShowCount: 0, relation };
      setAccounts((prev) => ({ ...prev, [phone]: [...(prev[phone] ?? []), member] }));
      return { ok: true, id: member.id };
    },
    [existsAtClinic, nextPatientId, phone],
  );

  const removeFamilyMember = useCallback(
    (id) => {
      if (appointments.some((a) => a.patientId === id && isActive(a, tickets))) return { error: "upcoming" };
      setAccounts((prev) => ({ ...prev, [phone]: (prev[phone] ?? []).filter((p) => p.id !== id) }));
      return { ok: true };
    },
    [appointments, phone],
  );

  const patientById = useCallback(
    (id) => people.find((p) => p.id === id) ?? allPatients.find((p) => p.id === id),
    [people],
  );

  const startConsult = useCallback((ticketId) => {
    setTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, status: "inConsult" } : t)));
  }, []);

  const finishConsult = useCallback(
    (ticketId, { diagnosis, notes, items, testIds }) => {
      const ticket = tickets.find((t) => t.id === ticketId);
      const appt = appointments.find((a) => a.id === ticket.appointmentId);
      const next = (list) => Math.max(0, ...list.map((x) => x.id)) + 1;
      const base = { patientId: appt.patientId, doctorId: appt.doctorId };

      setTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, status: "done" } : t)));
      setVisits((prev) => [...prev, { id: next(prev), ...base, date: TODAY, diagnosis, notes }]);
      if (items.length) {
        setPrescriptions((prev) => [
          ...prev,
          {
            id: next(prev),
            ...base,
            issuedAt: `${TODAY}T${NOW_TIME}`,
            items: items.map((it, i) => ({ id: i + 1, name: it.name, dose: it.dose, qty: Number(it.qty) })),
          },
        ]);
      }
      if (testIds.length) {
        setLabRequests((prev) => {
          let id = next(prev);
          return [
            ...prev,
            ...testIds.map((serviceId) => ({
              id: id++,
              ...base,
              serviceId,
              requestedAt: `${TODAY}T${NOW_TIME}`,
              status: "pending",
              result: null,
              history: [],
            })),
          ];
        });
      }
    },
    [tickets, appointments],
  );

  const addAppointment = useCallback((appointment) => {
    setAppointments((prev) => [
      ...prev,
      { ...appointment, id: Math.max(...prev.map((a) => a.id)) + 1, status: "booked" },
    ]);
  }, []);

  const cancelAppointment = useCallback((id) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "cancelled", paid: 0 } : a)),
    );
  }, []);

  const markRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  }, []);

  const myNotifications = useMemo(
    () => (phone === demoHolder.phone ? notifications : []),
    [phone, notifications],
  );

  const value = useMemo(
    () => ({
      signedIn,
      role,
      doctor,
      phone,
      hasAccount,
      signIn,
      signOut,
      register,
      deleteAccount,
      holder,
      family,
      patientById,
      addFamilyMember,
      removeFamilyMember,
      lang,
      changeLanguage,
      appointments,
      tickets,
      visits,
      prescriptions,
      labRequests,
      startConsult,
      finishConsult,
      addAppointment,
      cancelAppointment,
      notifications: myNotifications,
      markRead,
      notifyOn,
      setNotifyOn,
    }),
    [
      signedIn, role, doctor, phone, hasAccount, signIn, signOut, register, deleteAccount, holder, family, patientById,
      addFamilyMember, removeFamilyMember, lang, changeLanguage, appointments, addAppointment,
      cancelAppointment, myNotifications, markRead, notifyOn, tickets, visits, prescriptions, labRequests,
      startConsult, finishConsult,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);
