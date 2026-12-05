import { Linking, Pressable, Switch, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Bell, Globe, LogOut, MapPin, Phone, Trash2, UserPlus, UserX } from "lucide-react-native";
import Screen from "@/components/ui/Screen";
import Text from "@/components/ui/Text";
import Card from "@/components/ui/Card";
import Section from "@/components/ui/Section";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import Segmented from "@/components/ui/Segmented";
import { ageOf, doctors } from "@/data";
import { useAccount } from "./useAccount";

function Row({ icon, title, subtitle, children, onPress }) {
  return (
    <Card onPress={onPress} className="flex-row items-center gap-3">
      <View className="size-11 items-center justify-center rounded-xl bg-primary/10">{icon}</View>
      <View className="flex-1">
        <Text weight="medium" className="text-[17px] leading-7">
          {title}
        </Text>
        {subtitle ? <Text className="text-[14px] leading-5 text-muted-foreground">{subtitle}</Text> : null}
      </View>
      {children}
    </Card>
  );
}

export default function AccountScreen() {
  const { t } = useTranslation();
  const { lang, selectLanguage, notifyOn, setNotifyOn, logout, holder, family, addMember, confirmRemove, confirmDelete } = useAccount();
  const clinicPhone = doctors[0].phone;

  return (
    <Screen title={t("account.title")}>
      <Card className="flex-row items-center gap-4">
        <Avatar name={holder.name} size={64} />
        <View className="flex-1">
          <Text weight="bold" className="text-[20px] leading-8">
            {holder.name}
          </Text>
          <Text className="text-[16px] text-muted-foreground" style={{ writingDirection: "ltr", textAlign: "left" }}>
            {holder.phone}
          </Text>
        </View>
      </Card>

      <Section title={t("account.family")}>
        <Text className="-mt-2 text-[14px] leading-6 text-muted-foreground">{t("account.familyDesc")}</Text>
        {family.map((f) => (
          <Card key={f.patientId} className="flex-row items-center gap-3">
            <Avatar name={f.patient.name} size={44} />
            <View className="flex-1">
              <Text weight="medium" className="text-[17px] leading-7">
                {f.patient.name}
              </Text>
              <Text className="text-[14px] text-muted-foreground">
                {t(`relation.${f.relation}`)} · {t(`gender.${f.patient.gender}`)} · {t("common.yearsOld", { age: ageOf(f.patient) })}
              </Text>
            </View>
            {f.relation !== "self" ? (
              <Pressable
                onPress={() => confirmRemove(f)}
                accessibilityRole="button"
                accessibilityLabel={t("account.remove")}
                hitSlop={8}
                className="size-11 items-center justify-center rounded-xl active:bg-destructive/10"
              >
                <UserX size={22} color="#AD1F1F" />
              </Pressable>
            ) : null}
          </Card>
        ))}
        <Button variant="soft" icon={<UserPlus size={20} color="#1F4FB7" />} title={t("account.addMember")} onPress={addMember} />
      </Section>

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
        <Row icon={<Bell size={22} color="#1F4FB7" />} title={t("account.notifications")} subtitle={t("account.notificationsDesc")}>
          <Switch value={notifyOn} onValueChange={setNotifyOn} trackColor={{ true: "#1F4FB7" }} />
        </Row>
        <Row
          icon={<Phone size={22} color="#1F4FB7" />}
          title={t("account.contact")}
          subtitle={clinicPhone}
          onPress={() => Linking.openURL(`tel:${clinicPhone}`)}
        />
        <Row icon={<MapPin size={22} color="#1F4FB7" />} title={t("appName")} subtitle={t("account.location")} />
      </Section>

      <View className="gap-3">
        <Button variant="outline" icon={<LogOut size={20} color="#141C34" />} title={t("account.logout")} onPress={logout} />
        <Button variant="danger" icon={<Trash2 size={20} color="#AD1F1F" />} title={t("account.deleteAccount")} onPress={confirmDelete} />
      </View>
    </Screen>
  );
}
