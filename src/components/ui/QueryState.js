import { ActivityIndicator, View } from "react-native";
import { useTranslation } from "react-i18next";
import { TriangleAlert } from "lucide-react-native";
import Text from "@/components/ui/Text";
import Button from "@/components/ui/Button";

export default function QueryState({ queries, children }) {
  const { t } = useTranslation();
  const list = Array.isArray(queries) ? queries : [queries];
  const failed = list.find((q) => q.isError && !q.data);

  if (failed) {
    return (
      <View className="items-center gap-3 rounded-2xl border border-border bg-card p-6">
        <TriangleAlert size={28} color="#AD1F1F" />
        <Text className="text-center text-[16px] leading-7 text-muted-foreground">{failed.error?.message}</Text>
        <Button variant="outline" size="md" title={t("common.retry")} onPress={() => list.forEach((q) => q.refetch())} />
      </View>
    );
  }

  if (list.some((q) => q.isPending)) {
    return (
      <View className="items-center py-10">
        <ActivityIndicator size="large" color="#1F4FB7" />
      </View>
    );
  }

  return children();
}
