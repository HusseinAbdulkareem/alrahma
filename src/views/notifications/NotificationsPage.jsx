"use client";

import { Bell, CalendarClock, FlaskConical, Hourglass, Pill, Wallet } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Card } from "@/components/ui/card";
import EmptyCard from "@/components/shared/EmptyCard";
import PageHeader from "@/components/shared/PageHeader";
import QueryState from "@/components/shared/QueryState";
import { timeAgo } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { useNotifications } from "./useNotifications";

const ICONS = {
  yourTurn: Hourglass,
  doctorDelay: Hourglass,
  labReady: FlaskConical,
  testsRequested: FlaskConical,
  prescriptionIssued: Pill,
  refunded: Wallet,
};

export default function NotificationsPage() {
  const { t } = useTranslation();
  const { query, notifications } = useNotifications();

  return (
    <>
      <PageHeader title={t("notifications.title")} />
      <QueryState queries={query}>
        {() =>
          notifications.length === 0 ? (
            <EmptyCard icon={Bell} title={t("notifications.empty")} />
          ) : (
            <div className="space-y-3">
              {notifications.map((n) => {
                const Icon = ICONS[n.type] ?? CalendarClock;
                return (
                  <Card key={n.id} className="flex items-start gap-3 p-4 shadow-sm">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="size-5" />
                    </span>
                    <div className="flex-1">
                      <p className={cn("font-medium", !n.readAt && "font-bold")}>{n.title}</p>
                      <p className="text-sm text-muted-foreground">{n.body}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{timeAgo(n.createdAt)}</p>
                    </div>
                    {!n.readAt ? <span className="mt-2 size-2.5 rounded-full bg-highlight" /> : null}
                  </Card>
                );
              })}
            </div>
          )
        }
      </QueryState>
    </>
  );
}
