import i18n from "i18next";
import { initReactI18next } from "react-i18next";

// تُقرأ كل ملفات الترجمة تلقائياً: locales/<لغة>/<namespace>.json
const files = import.meta.glob("./locales/*/*.json", {
  eager: true,
  import: "default",
});
const resources = {};
for (const [path, data] of Object.entries(files)) {
  const [, lng, ns] = path.match(/\.\/locales\/(\w+)\/(\w+)\.json$/);
  (resources[lng] ??= {})[ns] = data;
}
const namespaces = Object.keys(resources.ar);

export const LANGUAGES = {
  ar: { label: "العربية", short: "ع", dir: "rtl" },
  en: { label: "English", short: "EN", dir: "ltr" },
};
const STORAGE_KEY = "lang";

const saved = (() => {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
})();

i18n.use(initReactI18next).init({
  resources,
  lng: LANGUAGES[saved] ? saved : "ar",
  fallbackLng: "ar",
  defaultNS: "common",
  ns: namespaces,
  interpolation: { escapeValue: false },
});

// اتجاه الصفحة ولغتها يتبعان اللغة المختارة
const applyLanguage = (lng) => {
  const root = document.documentElement;
  root.lang = lng;
  root.dir = LANGUAGES[lng]?.dir ?? "rtl";
  try {
    localStorage.setItem(STORAGE_KEY, lng);
  } catch {
    /* التخزين غير متاح: نتابع دونه */
  }
};
applyLanguage(i18n.language);
i18n.on("languageChanged", applyLanguage);

export default i18n;
