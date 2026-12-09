import i18n from "@/i18n";

const MONTHS = {
  ar: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};
const WEEKDAYS = {
  ar: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
};
const WEEKDAYS_SHORT = {
  ar: ["أحد", "اثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"],
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
};

const lang = () => (i18n.language === "en" ? "en" : "ar");
const pad = (n) => String(n).padStart(2, "0");

export const parseISO = (iso) =>
  new Date(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));

export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const addDays = (iso, n) => {
  const d = parseISO(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
};

export function formatDate(iso) {
  const d = parseISO(iso.slice(0, 10));
  return `${d.getDate()} ${MONTHS[lang()][d.getMonth()]} ${d.getFullYear()}`;
}

export function formatDayMonth(iso) {
  const d = parseISO(iso.slice(0, 10));
  return `${d.getDate()} ${MONTHS[lang()][d.getMonth()]}`;
}

export const weekdayName = (iso) => WEEKDAYS[lang()][parseISO(iso).getDay()];
export const weekdayShort = (iso) => WEEKDAYS_SHORT[lang()][parseISO(iso).getDay()];

export function formatTime(hhmm) {
  const h = +hhmm.slice(0, 2);
  const m = hhmm.slice(3, 5);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const suffix = lang() === "ar" ? (h < 12 ? "ص" : "م") : h < 12 ? "AM" : "PM";
  return `${h12}:${m} ${suffix}`;
}

export const formatIQD = (n) =>
  `${Number(n).toLocaleString("en-US")} ${i18n.t("currency")}`;

export const today = () => toISO(new Date());

export function ageOf(birthDate) {
  const [y, m, d] = birthDate.split("-").map(Number);
  const [ty, tm, td] = today().split("-").map(Number);
  return ty - y - (tm < m || (tm === m && td < d) ? 1 : 0);
}

export function timeAgo(at) {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(at).getTime()) / 60000));
  if (minutes < 1) return i18n.t("notifications.ago.now");
  if (minutes < 60) return i18n.t("notifications.ago.min", { n: minutes });
  if (minutes < 1440) return i18n.t("notifications.ago.hour", { n: Math.round(minutes / 60) });
  return i18n.t("notifications.ago.day", { n: Math.round(minutes / 1440) });
}
