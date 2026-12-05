import { useEffect } from "react";
import { Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Bell, CalendarClock, FlaskConical, Hourglass, ArrowRight, ArrowLeft } from "lucide-react-native";
import { I18nManager } from "react-native";
import Screen from "@/components/ui/Screen";
import Text from "@/components/ui/Text";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import { doctorById, serviceById } from "@/data";
import { formatTime } from "@/lib/dates";
import { useApp } from "@/lib/store";

const ICONS = { reminder: CalendarClock, result: FlaskConical, queue: Hourglass, changed: CalendarClock };

export default function NotificationsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { notifications, markRead } = useApp();
  const Back = I18nManager.isRTL ? ArrowRight : ArrowLeft;

  useEffect(() => {
    const id = setTimeout(markRead, 800);
    return () => clearTimeout(id);
  }, [markRead]);

  const message = (n) =>
    t(`notifications.items.${n.kind}`, {
      doctor: n.doctorId ? doctorById(n.doctorId).name : "",
      time: n.time ? formatTime(n.time) : "",
      test: n.serviceId ? serviceById(n.serviceId).name : "",
    });
  const ago = (n) => (n.ago.unit === "day" ? t("notifications.ago.day") : t(`notifications.ago.${n.ago.unit}`, { n: n.ago.n }));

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
      {notifications.length === 0 ? (
        <EmptyState icon={<Bell size={28} color="#5A6A8C" />} title={t("notifications.empty")} />
      ) : (
        notifications.map((n) => {
          const Icon = ICONS[n.kind];
          return (
            <Card key={n.id} className="flex-row items-start gap-3">
              <View className="size-11 items-center justify-center rounded-xl bg-primary/10">
                <Icon size={22} color="#1F4FB7" />
              </View>
              <View className="flex-1 gap-1">
                <Text weight={n.unread ? "bold" : "regular"} className="text-[16px] leading-6">
                  {message(n)}
                </Text>
                <Text className="text-[13px] text-muted-foreground">{ago(n)}</Text>
              </View>
              {n.unread ? <View className="mt-2 size-2.5 rounded-full bg-highlight" /> : null}
            </Card>
          );
        })
      )}
    </Screen>
  );
}
