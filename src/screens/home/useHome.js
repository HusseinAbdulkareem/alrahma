import { useQueries } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useNotificationFeed } from "@/hooks/useLiveNotifications";
import { api } from "@/lib/api";
import { isUpcoming, sortAsc } from "@/lib/appointments";
import { today } from "@/lib/dates";
import { useApi, useFamily } from "@/lib/query";

export function useHome() {
  const { i18n } = useTranslation();
  const appointments = useApi("patient/appointments", undefined, { refetchInterval: 30000 });
  const familyQuery = useFamily();
  const feed = useNotificationFeed();
  const family = familyQuery.data ?? [];

  const files = useQueries({
    queries: family.map((member) => ({
      queryKey: [i18n.language, `patient/file/${member.patientId}`, null],
      queryFn: () => api(`patient/file/${member.patientId}`).then((response) => response.data),
    })),
  });

  const all = appointments.data ?? [];
  const upcoming = sortAsc(all.filter(isUpcoming));
  const results = files
    .flatMap((file, index) =>
      (file.data?.labs ?? [])
        .filter((lab) => lab.status === "confirmed")
        .map((lab) => ({ ...lab, patient: family[index], patientName: family[index].name })),
    )
    .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt))
    .slice(0, 2);

  const holder = family.find((member) => member.relation === "self");

  return {
    query: [appointments, familyQuery],
    name: holder?.name.split(" ")[0] ?? "",
    relationOf: (patientId) => family.find((member) => member.patientId === patientId)?.relation,
    todayList: sortAsc(all.filter((a) => a.date === today() && !["cancelled", "needsRebook"].includes(a.status))),
    next: upcoming.find((a) => a.date > today()) ?? null,
    results,
    unread: feed.data?.unread ?? 0,
  };
}
