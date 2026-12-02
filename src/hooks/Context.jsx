import React, { createContext, useEffect, useState } from "react";
import { USER_TYPES } from "@/app/userTypes";
export const Context = createContext(null);
export const ContextProvider = ({ children }) => {
  const [token, setToken] = useState(
    () => localStorage.getItem("token") || null
  );
  const [userToken, setUserToken] = useState(() => {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  });

  // نوع المستخدم (الدور): تجريبي لحد ما ينجاب من الباك إند مع تسجيل الدخول
  const [userType, setUserType] = useState(() => {
    const saved = localStorage.getItem("userType");
    return USER_TYPES[saved] ? saved : "admin";
  });

  useEffect(() => {
    localStorage.setItem("userType", userType);
  }, [userType]);

  useEffect(() => {
    if (token) {
      localStorage.setItem("token", token);
    } else {
      localStorage.removeItem("token");
    }

    if (userToken) {
      localStorage.setItem("user", JSON.stringify(userToken));
    } else {
      localStorage.removeItem("user");
    }
  }, [token, userToken]);

  const removeToken = () => {
    setToken(null);
    localStorage.removeItem("token");
  };
  const removeUserToken = () => {
    setUserToken(null);
    localStorage.removeItem("user");
  };

  const value = {
    token,
    setToken,
    userToken,
    setUserToken,
    userType,
    setUserType,
    removeToken,
    removeUserToken,
  };

  return <Context.Provider value={value}>{children}</Context.Provider>;
};
