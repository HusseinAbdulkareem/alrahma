import { createContext, useCallback, useEffect, useState } from "react";
import { USER_TYPES } from "@/app/userTypes";

export const Context = createContext(null);

// الجلسة المحفوظة. دور غير معروف أو بيانات ناقصة = لا توجد جلسة
const readSession = () => {
  try {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user"));
    return token && USER_TYPES[user?.role] ? { token, user } : null;
  } catch {
    return null;
  }
};

export const ContextProvider = ({ children }) => {
  const [session, setSession] = useState(readSession);

  // يُكتب في التخزين فوراً (لا عبر useEffect) حتى يجد أول طلب بعد الدخول الرمز
  const signIn = useCallback((token, user) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    setSession({ token, user });
  }, []);

  const signOut = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setSession(null);
  }, []);

  useEffect(() => {
    window.addEventListener("auth:expired", signOut);
    // تسجيل خروج أو دخول من تبويب آخر
    const sync = () => setSession(readSession());
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("auth:expired", signOut);
      window.removeEventListener("storage", sync);
    };
  }, [signOut]);

  const value = {
    token: session?.token ?? null,
    user: session?.user ?? null,
    userType: session?.user.role ?? null,
    signIn,
    signOut,
  };

  return <Context.Provider value={value}>{children}</Context.Provider>;
};
