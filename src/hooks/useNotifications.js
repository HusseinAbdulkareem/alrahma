import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import i18n from "@/i18n";
import { useAction, useApi } from "@/lib/query";
import { listen } from "@/lib/socket";

export function useNotifications() {
  const queryClient = useQueryClient();
  const { run } = useAction();
  const { data } = useApi("notifications", undefined, { refetchInterval: 60000 });

  const channel = data?.channel;
  const socket = data?.socket ? JSON.stringify(data.socket) : null;

  useEffect(() => {
    if (!channel || !socket) return undefined;

    return listen(JSON.parse(socket), channel, (event) => {
      const english = i18n.language.startsWith("en");
      toast.info(english ? event.titleEn : event.title, {
        description: english ? event.bodyEn : event.body,
      });
      queryClient.invalidateQueries();
    });
  }, [channel, socket, queryClient]);

  return {
    items: data?.items ?? [],
    unread: data?.unread ?? 0,
    read: (id) => run({ url: `notifications/${id}/read` }),
    readAll: () => run({ url: "notifications/read-all" }),
  };
}
