import { useSyncExternalStore } from "react";
import { DevSettings, I18nManager } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import i18n from "@/i18n";

const KEY = "alrahma.session.v1";
const DIR_KEY = "alrahma.dir";

let state = { ready: false, token: null, lang: "ar", notifyOn: true };
const listeners = new Set();

const emit = () => listeners.forEach((listener) => listener());

function setState(changes) {
  state = { ...state, ...changes };
  const { token, lang, notifyOn } = state;
  AsyncStorage.setItem(KEY, JSON.stringify({ token, lang, notifyOn })).catch(() => {});
  emit();
}

const applyDirection = (lang) => {
  const rtl = lang === "ar";
  if (rtl === I18nManager.isRTL) return false;
  I18nManager.allowRTL(rtl);
  I18nManager.forceRTL(rtl);
  return true;
};

export async function hydrate() {
  let saved = null;
  try {
    saved = JSON.parse(await AsyncStorage.getItem(KEY));
  } catch {
    saved = null;
  }
  const lang = saved?.lang === "en" ? "en" : "ar";
  await i18n.changeLanguage(lang);
  state = { ...state, ...saved, lang, ready: true };
  emit();

  if (applyDirection(lang)) {
    const tried = await AsyncStorage.getItem(DIR_KEY).catch(() => null);
    if (tried !== String(lang === "ar")) {
      await AsyncStorage.setItem(DIR_KEY, String(lang === "ar")).catch(() => {});
      if (__DEV__) DevSettings.reload();
    }
  }
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useSession = () => useSyncExternalStore(subscribe, () => state, () => state);

export const getToken = () => state.token;
export const setSession = (token) => setState({ token });
export const clearSession = () => setState({ token: null });
export const setNotifyOn = (notifyOn) => setState({ notifyOn });

export async function setLanguage(lang) {
  await i18n.changeLanguage(lang);
  setState({ lang });
  const needsRestart = applyDirection(lang);
  if (needsRestart) await AsyncStorage.setItem(DIR_KEY, String(lang === "ar")).catch(() => {});
  return needsRestart;
}
