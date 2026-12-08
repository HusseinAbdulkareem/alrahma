"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import i18n from "@/i18n";
import { useApi } from "@/lib/query";
import { listen } from "@/lib/socket";
import { useStore } from "@/lib/store";

// قائمة الإشعارات من الـ API، وتصل الجديدة فورًا عبر WebSocket
export function useNotificationFeed() {
  // التحديث الدوري احتياط عند توقف خادم WebSocket
  return useApi("notifications", undefined, { refetchInterval: 60000 });
}

// يُستدعى مرة واحدة في هيكل الموقع
export function useLiveNotifications() {
  const queryClient = useQueryClient();
  const { notifyOn } = useStore();
  const { data } = useNotificationFeed();

  const channel = data?.channel;
  const socket = data?.socket ? JSON.stringify(data.socket) : null;

  useEffect(() => {
    if (!channel || !socket) return undefined;

    return listen(JSON.parse(socket), channel, (event) => {
      if (notifyOn) {
        const english = i18n.language === "en";
        toast.info(english ? event.titleEn : event.title, {
          description: english ? event.bodyEn : event.body,
        });
      }
      // الإشعار يعني أن شيئًا تغيّر: تُحدَّث الشاشة المفتوحة
      queryClient.invalidateQueries();
    });
  }, [channel, socket, notifyOn, queryClient]);

  return { unread: data?.unread ?? 0 };
}
