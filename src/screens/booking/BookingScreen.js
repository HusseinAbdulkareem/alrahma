import { Pressable, ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { ArrowLeft, ArrowRight, Banknote, CheckCircle2, CreditCard, X } from "lucide-react-native";
import { I18nManager } from "react-native";
import Text from "@/components/ui/Text";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Chip from "@/components/ui/Chip";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import { formatDate, formatDayMonth, formatIQD, formatTime, weekdayName, weekdayShort } from "@/lib/dates";
import QueryState from "@/components/ui/QueryState";
import { cn } from "@/lib/cn";
import { useApi, useDoctors, useFamily, usePolicies } from "@/lib/query";
import { useLocalSearchParams } from "expo-router";
import { STEPS, useBooking } from "./useBooking";

function Selectable({ selected, onPress, children }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      className={cn(
        "flex-row items-center gap-3 rounded-2xl border bg-card p-4 active:opacity-80",
        selected ? "border-primary bg-primary/5" : "border-border",
      )}
    >
      {children}
      <View className={cn("size-6 items-center justify-center rounded-full border-2", selected ? "border-primary bg-primary" : "border-input")}>
        {selected ? <View className="size-2 rounded-full bg-white" /> : null}
      </View>
    </Pressable>
  );
}

function Row({ label, value, strong }) {
  return (
    <View className="flex-row items-center justify-between gap-3">
      <Text className="text-[15px] text-muted-foreground">{label}</Text>
      <Text weight={strong ? "bold" : "medium"} className="flex-1 text-[16px]">
        {value}
      </Text>
    </View>
  );
}

function BookingFlow({ family, doctors, policies, old }) {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const b = useBooking({ family, doctors, policies, old });
  const Back = I18nManager.isRTL ? ArrowRight : ArrowLeft;
  const exit = () => router.back();

  if (b.done) {
    return (
      <View className="flex-1 items-center justify-center gap-6 bg-background px-6" style={{ paddingBottom: insets.bottom }}>
        <View className="size-24 items-center justify-center rounded-full bg-success/10">
          <CheckCircle2 size={56} color="#116940" />
        </View>
        <View className="items-center gap-2">
          <Text weight="bold" className="text-[26px] leading-10">
            {t("booking.doneTitle")}
          </Text>
          <Text className="text-center text-[16px] leading-7 text-muted-foreground">{t("booking.doneDesc")}</Text>
        </View>
        <Card className="w-full gap-2">
          <Row label={t("booking.patient")} value={b.done.patientName} />
          <Row label={t("common.doctor")} value={b.done.doctorName} />
          <Row label={t("common.date")} value={`${weekdayName(b.done.date)} ${formatDate(b.done.date)}`} />
          <Row label={t("common.time")} value={formatTime(b.done.time)} />
        </Card>
        <View className="w-full gap-3">
          <Button title={t("booking.viewAppointments")} onPress={() => router.replace("/appointments")} />
          <Button variant="outline" title={t("booking.backHome")} onPress={() => router.replace("/(tabs)")} />
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <View className="gap-3 px-5 pb-3" style={{ paddingTop: insets.top + 8 }}>
        <View className="flex-row items-center justify-between">
          <Pressable
            onPress={b.step === 0 || (b.isReschedule && b.step === 2) ? exit : b.prev}
            accessibilityRole="button"
            className="size-12 items-center justify-center rounded-full border border-border bg-card"
          >
            <Back size={22} color="#141C34" />
          </Pressable>
          <Text weight="bold" className="text-[20px]">
            {b.isReschedule ? t("appointments.reschedule") : t("booking.title")}
          </Text>
          <Pressable onPress={exit} accessibilityRole="button" className="size-12 items-center justify-center rounded-full">
            <X size={24} color="#5A6A8C" />
          </Pressable>
        </View>
        <View className="flex-row gap-1.5">
          {STEPS.map((s, i) => (
            <View key={s} className={cn("h-1.5 flex-1 rounded-full", i <= b.step ? "bg-primary" : "bg-border")} />
          ))}
        </View>
        <View>
          <Text className="text-[14px] text-muted-foreground">{t("booking.step", { n: b.step + 1, total: STEPS.length })}</Text>
          <Text weight="bold" className="text-[24px] leading-9">
            {t(`booking.steps.${STEPS[b.step]}`)}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 8, gap: 12 }} showsVerticalScrollIndicator={false}>
        {b.step === 0 &&
          b.family.map((f) => (
            <Selectable key={f.patientId} selected={b.patientId === f.patientId} onPress={() => b.pickPatient(f.patientId)}>
              <Avatar name={f.name} size={48} />
              <View className="flex-1">
                <Text weight="bold" className="text-[18px] leading-7">
                  {f.name}
                </Text>
                <Text className="text-[14px] text-muted-foreground">{t(`relation.${f.relation}`)}</Text>
              </View>
            </Selectable>
          ))}

        {b.step === 1 &&
          b.doctors.map((d) => (
            <Selectable key={d.id} selected={b.doctor?.id === d.id} onPress={() => b.pickDoctor(d.id)}>
              <Avatar name={d.name.replace("د. ", "")} size={48} />
              <View className="flex-1">
                <Text weight="bold" className="text-[18px] leading-7">
                  {d.name}
                </Text>
                <Text className="text-[14px] text-muted-foreground">{d.specialty}</Text>
                <Text weight="medium" className="text-[14px] text-primary">
                  {t("booking.fee", { amount: formatIQD(d.consultationFee) })}
                </Text>
              </View>
            </Selectable>
          ))}

        {b.step === 2 && (
          <View className="gap-5">
            {b.availability.isPending ? (
              <QueryState queries={b.availability}>{() => null}</QueryState>
            ) : b.days.length === 0 ? (
              <Text className="text-center text-[16px] text-muted-foreground">{t("booking.noDays")}</Text>
            ) : (
              <>
                <View className="gap-2">
                  <Text weight="bold" className="text-[18px]">
                    {t("booking.day")}
                  </Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                    {b.days.map((d) => {
                      const selected = b.date === d.date;
                      return (
                        <Pressable
                          key={d.date}
                          onPress={() => b.pickDate(d.date)}
                          accessibilityRole="button"
                          accessibilityState={{ selected }}
                          className={cn(
                            "min-w-[84px] items-center gap-0.5 rounded-2xl border px-3 py-3 active:opacity-80",
                            selected ? "border-primary bg-primary" : "border-border bg-card",
                          )}
                        >
                          <Text weight="medium" className={cn("text-[14px]", selected ? "text-primary-foreground" : "text-muted-foreground")}>
                            {weekdayShort(d.date)}
                          </Text>
                          <Text weight="bold" className={cn("text-[16px]", selected ? "text-primary-foreground" : "text-foreground")}>
                            {formatDayMonth(d.date)}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </View>
                <View className="gap-2">
                  <Text weight="bold" className="text-[18px]">
                    {t("booking.slots")}
                  </Text>
                  {!b.date ? (
                    <Text className="text-[15px] text-muted-foreground">{t("booking.pickDay")}</Text>
                  ) : b.slots.length === 0 ? (
                    <Text className="text-[15px] text-muted-foreground">{t("booking.noSlots")}</Text>
                  ) : (
                    <View className="flex-row flex-wrap gap-2">
                      {b.slots.map((s) => (
                        <Chip key={s} label={formatTime(s)} selected={b.time === s} onPress={() => b.setTime(s)} className="w-[31.5%]" />
                      ))}
                    </View>
                  )}
                </View>
              </>
            )}
          </View>
        )}

        {b.step === 3 && (
          <View className="gap-5">
            <Card className="gap-3">
              <Text weight="bold" className="text-[18px]">
                {t("booking.summary")}
              </Text>
              <Row label={t("booking.patient")} value={b.patient.name} />
              <Row label={t("common.doctor")} value={b.doctor.name} />
              <Row label={t("common.date")} value={`${weekdayName(b.date)} ${formatDate(b.date)}`} />
              <Row label={t("common.time")} value={formatTime(b.time)} />
              <Row label={t("booking.type")} value={t(`appointments.visitType.${b.visitType}`)} />
              <View className="my-1 h-px bg-border" />
              <Row label={t("booking.total")} value={formatIQD(b.doctor.consultationFee)} />
              <Row label={t("booking.deposit")} value={formatIQD(b.depositAmount)} strong />
              <Text className="text-[13px] text-muted-foreground">{t("booking.rest")}</Text>
            </Card>

            {b.hasDeposit ? (
            <View className="gap-3">
              <Selectable selected={b.payMode === "online"} onPress={() => b.setPayMode("online")}>
                <CreditCard size={26} color="#1F4FB7" />
                <View className="flex-1">
                  <Text weight="bold" className="text-[17px] leading-7">
                    {t("booking.payOnline")}
                  </Text>
                  <Text className="text-[14px] text-muted-foreground">{t("booking.payOnlineDesc")}</Text>
                </View>
              </Selectable>
              {!b.mustPayOnline ? (
                <Selectable selected={b.payMode === "clinic"} onPress={() => b.setPayMode("clinic")}>
                  <Banknote size={26} color="#1F4FB7" />
                  <View className="flex-1">
                    <Text weight="bold" className="text-[17px] leading-7">
                      {t("booking.payClinic")}
                    </Text>
                    <Text className="text-[14px] text-muted-foreground">{t("booking.payClinicDesc")}</Text>
                  </View>
                </Selectable>
              ) : (
                <Badge tone="waiting" label={t("booking.blocked")} className="self-stretch" />
              )}
            </View>
            ) : null}
            <Text className="text-[14px] leading-6 text-muted-foreground">{t("booking.policy", { hours: t("common.hours", { count: b.cancelWindowHours }) })}</Text>
          </View>
        )}
      </ScrollView>

      <View className="border-t border-border bg-card px-5 pt-3" style={{ paddingBottom: insets.bottom + 12 }}>
        {b.step < STEPS.length - 1 ? (
          <Button title={t("common.next")} onPress={b.next} disabled={!b.canNext} />
        ) : (
          <Button title={t("booking.confirm")} onPress={b.confirm} loading={b.pending} />
        )}
      </View>
    </View>
  );
}

export default function BookingScreen() {
  const { reschedule } = useLocalSearchParams();
  const family = useFamily();
  const doctors = useDoctors();
  const policies = useApi("policies");
  const appointments = useApi("patient/appointments");
  const queries = [family, doctors, policies, ...(reschedule ? [appointments] : [])];
  const old = reschedule ? appointments.data?.find((a) => String(a.id) === String(reschedule)) : null;

  return (
    <QueryState queries={queries}>
      {() => <BookingFlow family={family.data} doctors={doctors.data} policies={policies.data} old={old} />}
    </QueryState>
  );
}
