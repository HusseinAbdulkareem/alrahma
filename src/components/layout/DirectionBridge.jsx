"use client";

import { DirectionProvider } from "@radix-ui/react-direction";
import { useTranslation } from "react-i18next";

// يخلّي مكونات Radix (Select وغيرها) تتبع اتجاه اللغة الحالية
export default function DirectionBridge({ children }) {
  const { i18n } = useTranslation();
  return <DirectionProvider dir={i18n.dir()}>{children}</DirectionProvider>;
}
