"use client";

import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { WifiOff } from "lucide-react";
import { toast } from "sonner";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";

// ينبّه الموظف لما ينقطع الإنترنت (الشغل يستمر والبيانات تبقى على الجهاز)
export default function OfflineBanner() {
  const { t } = useTranslation();
  const online = useOnlineStatus();
  const wasOffline = useRef(false);

  useEffect(() => {
    if (!online) wasOffline.current = true;
    else if (wasOffline.current) {
      wasOffline.current = false;
      toast.success(t("offline.back"));
    }
  }, [online, t]);

  if (online) return null;

  return (
    <div
      role="status"
      className="flex items-center gap-2 border-b border-warning/30 bg-warning/15 px-4 py-2 text-sm text-warning-foreground"
    >
      <WifiOff className="h-4 w-4 shrink-0" />
      <span className="font-semibold">{t("offline.title")}</span>
      <span className="text-muted-foreground">{t("offline.desc")}</span>
    </div>
  );
}
