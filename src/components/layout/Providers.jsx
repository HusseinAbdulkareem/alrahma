"use client";

import { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import "@/i18n";
import AppToaster from "@/components/layout/AppToaster";
import DirectionBridge from "@/components/layout/DirectionBridge";
import PageLoader from "@/components/ui-states/PageLoader";
import { useStore } from "@/lib/store";

// ذاكرة بيانات لكل جلسة: لا يرى حسابٌ ما بقي من حساب آخر
function Session({ children }) {
  const [client] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 15000 } } }),
  );
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

export default function Providers({ children }) {
  const store = useStore();
  const lang = store?.lang;
  const { i18n } = useTranslation();

  useEffect(() => {
    if (!lang) return;
    i18n.changeLanguage(lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = i18n.dir(lang);
  }, [lang, i18n]);

  if (!lang || i18n.language !== lang) return <PageLoader fullScreen />;

  return (
    <DirectionBridge>
      <Session key={store.token ?? "guest"}>{children}</Session>
      <AppToaster />
    </DirectionBridge>
  );
}
