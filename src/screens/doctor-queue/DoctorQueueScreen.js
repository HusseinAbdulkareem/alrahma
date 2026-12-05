import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { ClipboardList, Stethoscope } from "lucide-react-native";
import Screen from "@/components/ui/Screen";
import Text from "@/components/ui/Text";
import Card from "@/components/ui/Card";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { formatTime } from "@/lib/dates";
import { useDoctorQueue } from "./useDoctorQueue";

function Stat({ value, label, tone }) {
  return (
    <Card className="flex-1 items-center gap-0.5 px-2 py-3">
      <Text weight="bold" className={`text-[28px] leading-[40px] ${tone}`}>
        {value}
      </Text>
      <Text className="text-center text-[14px] leading-5 text-muted-foreground">{label}</Text>
    </Card>
  );
}

export default function DoctorQueueScreen() {
  const { t } = useTranslation();
  const { doctor, rows, hasActive, counts, start, openFile } = useDoctorQueue();

  return (
    <Screen title={t("doctor.hello", { name: doctor.name })} subtitle={t("doctor.queueSubtitle")}>
      <View className="flex-row gap-3">
        <Stat value={counts.waiting} label={t("doctor.stats.waiting")} tone="text-warning" />
        <Stat value={counts.inConsult} label={t("doctor.stats.inConsult")} tone="text-primary" />
        <Stat value={counts.done} label={t("doctor.stats.done")} tone="text-success" />
      </View>

      {rows.length === 0 ? (
        <EmptyState icon={<ClipboardList size={28} color="#5A6A8C" />} title={t("doctor.empty")} description={t("doctor.emptyDesc")} />
      ) : (
        rows.map((row) => {
          const active = row.status === "inConsult";
          const canStart = row.status === "waiting" && !hasActive;
          return (
            <Card key={row.id} onPress={() => openFile(row)} className="gap-3">
              <View className="flex-row items-center gap-3">
                <Avatar name={row.patient.name} size={48} />
                <View className="flex-1">
                  <Text weight="bold" className="text-[18px] leading-7">
                    {row.patient.name}
                  </Text>
                  <Text className="text-[14px] text-muted-foreground">
                    {t(`gender.${row.patient.gender}`)} · {t("common.yearsOld", { age: row.age })} · {t(`appointments.visitType.${row.visitType}`)}
                  </Text>
                </View>
                <Badge tone={row.status} label={t(`doctor.status.${row.status}`)} />
              </View>
              <Text className="text-[15px] text-muted-foreground">
                {row.arrivedAt
                  ? t("doctor.arrivedAt", { time: formatTime(row.arrivedAt) })
                  : t("doctor.appointmentAt", { time: formatTime(row.time) })}
              </Text>
              {active ? (
                <Button icon={<Stethoscope size={20} color="#FFFFFF" />} title={t("doctor.continue")} onPress={() => start(row)} />
              ) : row.status === "waiting" ? (
                <Button
                  title={canStart ? t("doctor.start") : t("doctor.finishFirst")}
                  disabled={!canStart}
                  onPress={() => start(row)}
                  icon={<Stethoscope size={20} color="#FFFFFF" />}
                />
              ) : null}
            </Card>
          );
        })
      )}
    </Screen>
  );
}
