import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { CheckCircle2, Clock, Hourglass, Stethoscope } from "lucide-react-native";
import Text from "@/components/ui/Text";

export default function QueueBanner({ status, queue: info }) {
  const { t } = useTranslation();

  if (status === "waiting" && info) {
    const ahead =
      info.ahead === 0
        ? t("home.queue.next")
        : info.ahead === 1
          ? t("home.queue.aheadOne")
          : t("home.queue.ahead", { count: info.ahead });
    return (
      <View className="gap-1 rounded-xl bg-warning/10 p-3">
        <View className="flex-row items-center gap-2">
          <Hourglass size={20} color="#7F4605" />
          <Text weight="bold" className="text-[18px] text-warning">
            {t("home.queue.yourTurn", { n: info.position })}
          </Text>
        </View>
        <Text className="text-[15px] leading-6 text-warning">
          {ahead}
          {info.waitMinutes > 0 ? ` · ${t("home.queue.waitApprox", { min: info.waitMinutes })}` : ""}
        </Text>
      </View>
    );
  }

  if (status === "inConsult") {
    return (
      <View className="flex-row items-center gap-2 rounded-xl bg-secondary p-3">
        <Stethoscope size={20} color="#FFFFFF" />
        <Text weight="bold" className="flex-1 text-[16px] text-secondary-foreground">
          {t("home.queue.inConsult")}
        </Text>
      </View>
    );
  }

  if (status === "done") {
    return (
      <View className="flex-row items-center gap-2 rounded-xl bg-success/10 p-3">
        <CheckCircle2 size={20} color="#116940" />
        <Text weight="medium" className="flex-1 text-[16px] text-success">
          {t("home.queue.done")}
        </Text>
      </View>
    );
  }

  if (status !== "booked") return null;

  return (
    <View className="flex-row items-start gap-2 rounded-xl bg-primary/10 p-3">
      <Clock size={20} color="#1F4FB7" />
      <Text className="flex-1 text-[15px] leading-6 text-primary">{t("home.queue.notArrived")}</Text>
    </View>
  );
}
