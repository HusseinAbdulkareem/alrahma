import { View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { FileText, FlaskConical } from "lucide-react-native";
import Screen from "@/components/ui/Screen";
import Text from "@/components/ui/Text";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { doctorById, serviceById } from "@/data";
import { useApp } from "@/lib/store";
import { formatDate } from "@/lib/dates";

export default function LabResultScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { patientById, labRequests } = useApp();
  const lab = labRequests.find((l) => String(l.id) === String(id));
  if (!lab) return null;

  const test = serviceById(lab.serviceId);
  const ready = lab.status === "confirmed";
  const cfg = test.result;
  const value = lab.result?.value;
  const numeric = cfg.kind === "number" && value !== "" && value != null;
  const n = Number(value);
  const level = !numeric ? null : n < cfg.min ? "low" : n > cfg.max ? "high" : "normal";
  const tone = level === "normal" ? "success" : "danger";

  return (
    <Screen title={test.name} subtitle={`${patientById(lab.patientId).name} · ${formatDate(lab.requestedAt)}`} tabBarSpace={false}>
      <Card className="items-center gap-3 py-6">
        <View className="size-16 items-center justify-center rounded-2xl bg-success/10">
          <FlaskConical size={32} color="#116940" />
        </View>
        {ready ? (
          numeric ? (
            <>
              <Text className="text-[15px] text-muted-foreground">{t("file.lab.value")}</Text>
              <View className="flex-row items-end gap-2">
                <Text weight="bold" className="text-[44px] leading-[52px]">
                  {value}
                </Text>
                <Text className="mb-2 text-[16px] text-muted-foreground" style={{ writingDirection: "ltr" }}>
                  {cfg.unit}
                </Text>
              </View>
              <Badge tone={tone} label={t(`file.lab.${level}`)} className="self-center" />
              <Text className="text-[15px] text-muted-foreground">
                {t("file.lab.normalRange")}: {cfg.min} – {cfg.max} {cfg.unit}
              </Text>
            </>
          ) : (
            <View className="items-center gap-2">
              <FileText size={28} color="#1F4FB7" />
              <Text className="text-[15px] text-muted-foreground">{t("file.lab.attachment")}</Text>
              <Text weight="medium" className="text-[16px]" style={{ writingDirection: "ltr" }}>
                {lab.result?.fileName}
              </Text>
            </View>
          )
        ) : (
          <Text className="px-4 text-center text-[16px] leading-7 text-muted-foreground">{t("file.lab.pendingMsg")}</Text>
        )}
      </Card>
      <Text className="text-center text-[14px] text-muted-foreground">{doctorById(lab.doctorId).name}</Text>
      <Button variant="outline" title={t("common.back")} onPress={() => router.back()} />
    </Screen>
  );
}
