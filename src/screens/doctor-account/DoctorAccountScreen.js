import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { Globe, LogOut } from "lucide-react-native";
import Screen from "@/components/ui/Screen";
import Text from "@/components/ui/Text";
import Card from "@/components/ui/Card";
import Section from "@/components/ui/Section";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import Segmented from "@/components/ui/Segmented";
import { useDoctorAccount } from "./useDoctorAccount";

export default function DoctorAccountScreen() {
  const { t } = useTranslation();
  const { doctor, lang, selectLanguage, logout } = useDoctorAccount();

  return (
    <Screen title={t("account.title")}>
      <Card className="flex-row items-center gap-4">
        <Avatar name={doctor.name.replace("د. ", "")} size={64} />
        <View className="flex-1">
          <Text weight="bold" className="text-[20px] leading-8">
            {doctor.name}
          </Text>
          <Text className="text-[16px] text-muted-foreground">{doctor.specialty}</Text>
          <Text className="text-[16px] text-muted-foreground" style={{ writingDirection: "ltr", textAlign: "left" }}>
            {doctor.phone}
          </Text>
        </View>
      </Card>

      <Section title={t("account.settings")}>
        <Card className="gap-3">
          <View className="flex-row items-center gap-3">
            <Globe size={22} color="#1F4FB7" />
            <Text weight="medium" className="text-[17px]">
              {t("account.language")}
            </Text>
          </View>
          <Segmented
            value={lang}
            onChange={selectLanguage}
            options={[
              { value: "ar", label: "العربية" },
              { value: "en", label: "English" },
            ]}
          />
        </Card>
      </Section>

      <Button variant="outline" icon={<LogOut size={20} color="#141C34" />} title={t("account.logout")} onPress={logout} />
    </Screen>
  );
}
