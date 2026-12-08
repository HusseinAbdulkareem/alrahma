"use client";

import { useEffect } from "react";
import { useNotificationFeed } from "@/hooks/useLiveNotifications";
import { useAction } from "@/lib/query";

export function useNotifications() {
  const query = useNotificationFeed();
  const { run } = useAction();
  const unread = query.data?.unread ?? 0;

  // فتح الصفحة يعني أنه رآها، بعد لحظة حتى يلاحظ الجديد
  useEffect(() => {
    if (!unread) return undefined;
    const id = setTimeout(() => run({ path: "notifications/read-all" }), 1500);
    return () => clearTimeout(id);
  }, [unread, run]);

  return { query, notifications: query.data?.items ?? [] };
}
