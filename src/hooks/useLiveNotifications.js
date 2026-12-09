import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import i18n from "@/i18n";
import { useApi } from "@/lib/query";
import { useSession } from "@/lib/session";
import { listen } from "@/lib/socket";
import { toast } from "@/lib/toast";

export function useNotificationFeed() {
  return useApi("notifications", undefined, { refetchInterval: 60000 });
}

export function useLiveNotifications() {
  const client = useQueryClient();
  const { notifyOn } = useSession();
  const { data } = useNotificationFeed();

  const channel = data?.channel;
  const socket = data?.socket ? JSON.stringify(data.socket) : null;

  useEffect(() => {
    if (!channel || !socket) return undefined;

    return listen(JSON.parse(socket), channel, (event) => {
      if (notifyOn) {
        const english = i18n.language === "en";
        toast.info(english ? event.titleEn : event.title, english ? event.bodyEn : event.body);
      }
      client.invalidateQueries();
    });
  }, [channel, socket, notifyOn, client]);

  return { unread: data?.unread ?? 0 };
}
