"use client";

import { useTranslation } from "react-i18next";
import { Toaster } from "@/components/ui/sonner";

export default function AppToaster() {
  const { i18n } = useTranslation();
  return <Toaster position="top-center" richColors dir={i18n.dir()} />;
}
