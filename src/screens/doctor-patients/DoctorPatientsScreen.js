import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { UsersRound } from "lucide-react-native";
import Screen from "@/components/ui/Screen";
import Text from "@/components/ui/Text";
import Card from "@/components/ui/Card";
import Avatar from "@/components/ui/Avatar";
import Input from "@/components/ui/Input";
import Chevron from "@/components/ui/Chevron";
import EmptyState from "@/components/ui/EmptyState";
import { formatDate } from "@/lib/dates";
import { useDoctorPatients } from "./useDoctorPatients";

export default function DoctorPatientsScreen() {
  const { t } = useTranslation();
  const { rows, total, search, setSearch, open } = useDoctorPatients();

  return (
    <Screen title={t("doctor.patients.title")} subtitle={t("doctor.patients.count", { count: total })}>
      <Input value={search} onChangeText={setSearch} placeholder={t("doctor.patients.search")} />
      {rows.length === 0 ? (
        <EmptyState icon={<UsersRound size={28} color="#5A6A8C" />} title={t("doctor.patients.empty")} />
      ) : (
        rows.map((p) => (
          <Card key={p.id} onPress={() => open(p)} className="flex-row items-center gap-3">
            <Avatar name={p.name} size={48} />
            <View className="flex-1">
              <Text weight="bold" className="text-[17px] leading-7">
                {p.name}
              </Text>
              <Text className="text-[14px] text-muted-foreground">
                {t(`gender.${p.gender}`)} · {t("common.yearsOld", { age: p.age })}
              </Text>
              <Text className="text-[14px] text-muted-foreground">
                {p.lastVisit ? t("doctor.patients.lastVisit", { date: formatDate(p.lastVisit) }) : t("doctor.patients.noVisit")}
              </Text>
            </View>
            <Chevron />
          </Card>
        ))
      )}
    </Screen>
  );
}
