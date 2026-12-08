import { today } from "@/lib/dates";

const ACTIVE = ["pendingPayment", "booked", "waiting", "inConsult"];

// needsRebook يبقى ظاهرًا حتى يختار المراجع وقتًا آخر أو يلغي
export const isUpcoming = (appt) =>
  appt.status === "needsRebook" || (ACTIVE.includes(appt.status) && appt.date >= today());

const byDateTime = (a, b) => (a.date + a.time).localeCompare(b.date + b.time);
export const sortAsc = (list) => [...list].sort(byDateTime);
export const sortDesc = (list) => [...list].sort((a, b) => byDateTime(b, a));
