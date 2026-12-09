import { Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Bell, CalendarPlus, FlaskConical } from "lucide-react-native";
import Screen from "@/components/ui/Screen";
import Text from "@/components/ui/Text";
import Card from "@/components/ui/Card";
import Section from "@/components/ui/Section";
import Badge from "@/components/ui/Badge";
import Chevron from "@/components/ui/Chevron";
import EmptyState from "@/components/ui/EmptyState";
import AppointmentCard from "@/components/domain/AppointmentCard";
import QueryState from "@/components/ui/QueryState";
import { formatDate } from "@/lib/dates";
import { useHome } from "./useHome";

function BellButton({ unread, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className="size-12 items-center justify-center rounded-full border border-border bg-card active:opacity-80"
    >
      <Bell size={22} color="#141C34" />
      {unread > 0 ? <View className="absolute end-2.5 top-2.5 size-3 rounded-full border-2 border-card bg-highlight" /> : null}
    </Pressable>
  );
}

export default function HomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { query, name, todayList, next, results, relationOf, unread } = useHome();

  return (
    <Screen
      title={t("home.hello", { name })}
      subtitle={t("home.subtitle")}
      right={<BellButton unread={unread} onPress={() => router.push("/notifications")} />}
    >
      <Pressable
        onPress={() => router.push("/booking")}
        accessibilityRole="button"
        className="flex-row items-center gap-4 rounded-2xl bg-primary p-5 active:opacity-90"
      >
        <View className="size-14 items-center justify-center rounded-2xl bg-white/15">
          <CalendarPlus size={28} color="#FFFFFF" />
        </View>
        <View className="flex-1">
          <Text weight="bold" className="text-[20px] leading-8 text-primary-foreground">
            {t("home.bookNow")}
          </Text>
          <Text className="text-[15px] leading-6 text-primary-foreground/85">{t("home.bookNowDesc")}</Text>
        </View>
        <Chevron color="#FFFFFF" />
      </Pressable>

      <QueryState queries={query}>
        {() => (
          <>
      <Section title={t("home.todayTitle")}>
        {todayList.length === 0 ? (
          <Card>
            <Text className="text-center text-[16px] text-muted-foreground">{t("home.noToday")}</Text>
          </Card>
        ) : (
          todayList.map((a) => <AppointmentCard key={a.id} appt={a} relation={relationOf(a.patientId)} />)
        )}
      </Section>

      <Section title={t("home.upcomingTitle")} action={next ? t("common.viewAll") : null} onAction={() => router.push("/appointments")}>
        {next ? (
          <AppointmentCard appt={next} relation={relationOf(next.patientId)} />
        ) : (
          <EmptyState title={t("home.noUpcoming")} />
        )}
      </Section>

      <Section title={t("home.resultsTitle")} action={results.length ? t("common.viewAll") : null} onAction={() => router.push("/file")}>
        {results.length === 0 ? (
          <Card>
            <Text className="text-center text-[16px] text-muted-foreground">{t("home.noResults")}</Text>
          </Card>
        ) : (
          results.map((l) => (
            <Card key={l.id} onPress={() => router.push(`/lab/${l.patient.patientId}/${l.id}`)} className="flex-row items-center gap-3">
              <View className="size-12 items-center justify-center rounded-xl bg-success/10">
                <FlaskConical size={24} color="#116940" />
              </View>
              <View className="flex-1 gap-0.5">
                <Text weight="bold" className="text-[17px] leading-7">
                  {l.testName}
                </Text>
                <Text className="text-[14px] leading-6 text-muted-foreground">
                  {l.patientName} · {formatDate(l.requestedAt)}
                </Text>
              </View>
              <Badge tone="success" label={t("file.lab.ready")} />
              <Chevron />
            </Card>
          ))
        )}
      </Section>
          </>
        )}
      </QueryState>
    </Screen>
  );
}
