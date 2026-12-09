import { ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import Chip from "@/components/ui/Chip";
import { useFamily } from "@/lib/query";

export default function PersonChips({ value, onChange }) {
  const { t } = useTranslation();
  const family = useFamily().data ?? [];
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
      {family.map((member) => (
        <Chip
          key={member.patientId}
          label={member.relation === "self" ? t("relation.self") : member.name.split(" ")[0]}
          selected={value === member.patientId}
          onPress={() => onChange(member.patientId)}
        />
      ))}
    </ScrollView>
  );
}
