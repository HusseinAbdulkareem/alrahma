import { useEffect } from "react";
import { I18nManager, Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { ArrowLeft, ArrowRight, Bell, CalendarClock, FlaskConical, Hourglass, Pill, Wallet } from "lucide-react-native";
import Screen from "@/components/ui/Screen";
import Text from "@/components/ui/Text";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import QueryState from "@/components/ui/QueryState";
import { useNotificationFeed } from "@/hooks/useLiveNotifications";
import { timeAgo } from "@/lib/dates";
import { useAction } from "@/lib/query";

const ICONS = {
  yourTurn: Hourglass,
  doctorDelay: Hourglass,
  labReady: FlaskConical,
  testsRequested: FlaskConical,
  prescriptionIssued: Pill,
  refunded: Wallet,
};

export default function NotificationsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const query = useNotificationFeed();
  const { run } = useAction();
  const Back = I18nManager.isRTL ? ArrowRight : ArrowLeft;
  const unread = query.data?.unread ?? 0;
  const notifications = query.data?.items ?? [];

  useEffect(() => {
    if (!unread) return undefined;
    const id = setTimeout(() => run({ path: "notifications/read-all", silent: true }), 1500);
    return () => clearTimeout(id);
  }, [unread, run]);

  return (
    <Screen
      title={t("notifications.title")}
      tabBarSpace={false}
      right={
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          className="size-12 items-center justify-center rounded-full border border-border bg-card"
        >
          <Back size={22} color="#141C34" />
        </Pressable>
      }
    >
      <QueryState queries={query}>
        {() =>
          notifications.length === 0 ? (
            <EmptyState icon={<Bell size={28} color="#5A6A8C" />} title={t("notifications.empty")} />
          ) : (
            notifications.map((n) => {
              const Icon = ICONS[n.type] ?? CalendarClock;
              return (
                <Card key={n.id} className="flex-row items-start gap-3">
                  <View className="size-11 items-center justify-center rounded-xl bg-primary/10">
                    <Icon size={22} color="#1F4FB7" />
                  </View>
                  <View className="flex-1 gap-1">
                    <Text weight={n.readAt ? "medium" : "bold"} className="text-[16px] leading-6">
                      {n.title}
                    </Text>
                    <Text className="text-[14px] leading-6 text-muted-foreground">{n.body}</Text>
                    <Text className="text-[13px] text-muted-foreground">{timeAgo(n.createdAt)}</Text>
                  </View>
                  {!n.readAt ? <View className="mt-2 size-2.5 rounded-full bg-highlight" /> : null}
                </Card>
              );
            })
          )
        }
      </QueryState>
    </Screen>
  );
}
