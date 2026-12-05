import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { CalendarDays, Clock, Lock } from "lucide-react-native";
import Text from "@/components/ui/Text";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Avatar from "@/components/ui/Avatar";
import QueueBanner from "@/components/domain/QueueBanner";
import { TODAY, doctorById, policies } from "@/data";
import { useApp } from "@/lib/store";
import { formatDate, formatIQD, formatTime, weekdayName } from "@/lib/dates";
import { canModify, displayStatus, queueInfo } from "@/lib/appointments";

export default function AppointmentCard({ appt, appointments, tickets, withActions = false, onCancel, onReschedule }) {
  const { t } = useTranslation();
  const { family, patientById } = useApp();
  const doctor = doctorById(appt.doctorId);
  const patient = patientById(appt.patientId);
  const relation = family.find((f) => f.patientId === appt.patientId)?.relation;
  const status = displayStatus(appt, tickets);
  const isToday = appt.date === TODAY;
  const showQueue = isToday && status !== "cancelled" && status !== "noShow";
  const modifiable = canModify(appt, tickets);

  return (
    <Card className="gap-3">
      <View className="flex-row items-center gap-3">
        <Avatar name={doctor.name.replace("د. ", "")} size={48} />
        <View className="flex-1">
          <Text weight="bold" className="text-[18px] leading-7" numberOfLines={1}>
            {doctor.name}
          </Text>
          <Text className="text-[15px] leading-6 text-muted-foreground">{doctor.specialty}</Text>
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
          {patient.name}
          {relation && relation !== "self" ? ` · ${t(`relation.${relation}`)}` : ""}
        </Text>
        {appt.paid > 0 && status !== "cancelled" ? (
          <Text className="text-[14px] text-success">{t("appointments.paid", { amount: formatIQD(appt.paid) })}</Text>
        ) : null}
      </View>

      {showQueue ? <QueueBanner info={queueInfo(appt, appointments, tickets)} /> : null}

      {withActions && status === "booked" ? (
        modifiable ? (
          <View className="flex-row gap-3">
            <Button className="flex-1" size="md" variant="outline" title={t("appointments.reschedule")} onPress={() => onReschedule(appt)} />
            <Button className="flex-1" size="md" variant="danger" title={t("appointments.cancel")} onPress={() => onCancel(appt)} />
          </View>
        ) : (
          <View className="flex-row items-start gap-2 rounded-xl bg-muted p-3">
            <Lock size={16} color="#5A6A8C" />
            <Text className="flex-1 text-[14px] leading-6 text-muted-foreground">
              {t("appointments.lockedNote", { hours: policies.cancelWindowHours })}
            </Text>
          </View>
        )
      ) : null}
    </Card>
  );
}
