import { ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import Chip from "@/components/ui/Chip";
import { useApp } from "@/lib/store";

// اختيار الشخص (أنا / أفراد العائلة)
export default function PersonChips({ value, onChange, withAll = false }) {
  const { t } = useTranslation();
  const { family } = useApp();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
      {withAll ? <Chip label={t("common.all")} selected={value === null} onPress={() => onChange(null)} /> : null}
      {family.map((f) => (
        <Chip
          key={f.patientId}
          label={f.relation === "self" ? t("relation.self") : f.patient.name.split(" ")[0]}
          selected={value === f.patientId}
          onPress={() => onChange(f.patientId)}
        />
      ))}
    </ScrollView>
  );
}
