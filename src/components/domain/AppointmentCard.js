import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { CalendarDays, Clock, CreditCard, Lock, TriangleAlert } from "lucide-react-native";
import Text from "@/components/ui/Text";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Avatar from "@/components/ui/Avatar";
import QueueBanner from "@/components/domain/QueueBanner";
import { formatDate, formatIQD, formatTime, today, weekdayName } from "@/lib/dates";

const QUEUE = ["booked", "waiting", "inConsult", "done"];

export default function AppointmentCard({ appt, relation, actions }) {
  const { t } = useTranslation();
  const { status } = appt;
  const isToday = appt.date === today();
  const pending = status === "pendingPayment";
  const rebook = status === "needsRebook";

  return (
    <Card className="gap-3">
      <View className="flex-row items-center gap-3">
        <Avatar name={appt.doctorName.replace("د. ", "")} size={48} />
        <View className="flex-1">
          <Text weight="bold" className="text-[18px] leading-7" numberOfLines={1}>
            {appt.doctorName}
          </Text>
          <Text className="text-[15px] leading-6 text-muted-foreground">{appt.specialty}</Text>
        </View>
        <Badge tone={status} label={t(`status.${status}`)} />
      </View>

      <View className="gap-1.5 rounded-xl bg-muted/70 p-3">
        <View className="flex-row items-center gap-2">
          <CalendarDays size={18} color="#1F4FB7" />
          <Text weight="medium" className="text-[16px]">
            {isToday ? `${t("common.today")} · ` : ""}
            {weekdayName(appt.date)} {formatDate(appt.date)}
          </Text>
        </View>
        <View className="flex-row items-center gap-2">
          <Clock size={18} color="#1F4FB7" />
          <Text weight="medium" className="text-[16px]">
            {formatTime(appt.time)}
          </Text>
          <Text className="text-[15px] text-muted-foreground">· {t(`appointments.visitType.${appt.visitType}`)}</Text>
        </View>
      </View>

      <View className="flex-row items-center justify-between">
        <Text className="text-[15px] text-muted-foreground">
          {appt.patientName}
          {relation && relation !== "self" ? ` · ${t(`relation.${relation}`)}` : ""}
        </Text>
        {appt.paid > 0 && status !== "cancelled" ? (
          <Text className="text-[14px] text-success">{t("appointments.paid", { amount: formatIQD(appt.paid) })}</Text>
        ) : null}
      </View>

      {isToday && QUEUE.includes(status) ? <QueueBanner status={status} queue={appt.queue} /> : null}

      {pending ? (
        <View className="rounded-xl bg-warning/10 p-3">
          <Text className="text-[14px] leading-6 text-warning">
            {t("appointments.payNote", { amount: formatIQD(appt.amount), time: formatTime(appt.expiresAt.slice(11)) })}
          </Text>
        </View>
      ) : null}

      {rebook ? (
        <View className="flex-row items-start gap-2 rounded-xl bg-warning/10 p-3">
          <TriangleAlert size={16} color="#7F4605" />
          <Text className="flex-1 text-[14px] leading-6 text-warning">
            {t(actions?.doctorGone ? "appointments.doctorGone" : "appointments.rebookNote")}
          </Text>
        </View>
      ) : null}

      {actions && pending ? (
        <View className="flex-row gap-3">
          <Button className="flex-1" size="md" icon={<CreditCard size={18} color="#FFFFFF" />} title={t("appointments.pay")} onPress={() => actions.onPay(appt)} />
          <Button className="flex-1" size="md" variant="danger" title={t("appointments.cancel")} onPress={() => actions.onCancel(appt)} />
        </View>
      ) : null}

      {actions && (status === "booked" || rebook) ? (
        appt.canModify ? (
          <View className="flex-row gap-3">
            {rebook && actions.doctorGone ? null : (
              <Button
                className="flex-1"
                size="md"
                variant={rebook ? "primary" : "outline"}
                title={t("appointments.reschedule")}
                onPress={() => actions.onReschedule(appt)}
              />
            )}
            <Button className="flex-1" size="md" variant="danger" title={t("appointments.cancel")} onPress={() => actions.onCancel(appt)} />
          </View>
        ) : (
          <View className="flex-row items-start gap-2 rounded-xl bg-muted p-3">
            <Lock size={16} color="#5A6A8C" />
            <Text className="flex-1 text-[14px] leading-6 text-muted-foreground">
              {t("appointments.lockedNote", { hours: t("common.hours", { count: actions.cancelWindowHours }) })}
            </Text>
          </View>
        )
      ) : null}
    </Card>
  );
}
