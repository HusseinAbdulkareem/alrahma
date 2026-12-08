"use client";

import { useSyncExternalStore } from "react";

// ما يُحفظ في المتصفح فقط: رمز الدخول واللغة وتفضيل التنبيهات. البيانات كلها من الخادم
const KEY = "alrahma-portal.v2";

const seed = () => ({ token: null, lang: "ar", notifyOn: true });

let state = null;
const listeners = new Set();

function getSnapshot() {
  if (!state) {
    try {
      state = { ...seed(), ...JSON.parse(localStorage.getItem(KEY)) };
    } catch {
      state = seed();
    }
  }
  return state;
}

function setState(changes) {
  state = { ...getSnapshot(), ...changes };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* التخزين غير متاح: نكمل بالذاكرة */
  }
  listeners.forEach((listener) => listener());
}

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

// null على السيرفر وقبل قراءة التخزين
export const useStore = () => useSyncExternalStore(subscribe, getSnapshot, () => null);

export const getToken = () => getSnapshot().token;
export const setSession = (token) => setState({ token });
export const clearSession = () => setState({ token: null });
export const setNotifyOn = (notifyOn) => setState({ notifyOn });
export const setLanguage = (lang) => setState({ lang });
