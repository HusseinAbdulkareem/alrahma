import { View } from "react-native";
import { useTranslation } from "react-i18next";
import Input from "@/components/ui/Input";
import Text from "@/components/ui/Text";

const center = { textAlign: "center" };

// تاريخ الميلاد: يوم / شهر / سنة بثلاث خانات رقمية (أسهل لكبار السن من منتقي التاريخ)
export default function BirthDateInput({ label, value, onChange, error }) {
  const { t } = useTranslation();
  const set = (key) => (text) => onChange({ ...value, [key]: text.replace(/\D/g, "") });

  return (
    <View className="gap-1.5">
      {label ? (
        <Text weight="medium" className="text-[15px]">
          {label}
        </Text>
      ) : null}
      <View className="flex-row gap-2">
        <View className="flex-1">
          <Input value={value.day} onChangeText={set("day")} keyboardType="number-pad" maxLength={2} placeholder={t("family.day")} style={center} invalid={!!error} />
        </View>
        <View className="flex-1">
          <Input value={value.month} onChangeText={set("month")} keyboardType="number-pad" maxLength={2} placeholder={t("family.month")} style={center} invalid={!!error} />
        </View>
        <View className="flex-[1.5]">
          <Input value={value.year} onChangeText={set("year")} keyboardType="number-pad" maxLength={4} placeholder={t("family.year")} style={center} invalid={!!error} />
        </View>
      </View>
      {error ? <Text className="text-[14px] leading-6 text-destructive">{error}</Text> : null}
    </View>
  );
}
