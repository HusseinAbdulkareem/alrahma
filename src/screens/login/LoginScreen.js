import { Image, KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { ShieldCheck } from "lucide-react-native";
import Text from "@/components/ui/Text";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Chip from "@/components/ui/Chip";
import BirthDateInput from "@/components/ui/BirthDateInput";
import { useLogin } from "./useLogin";

// الأرقام تُكتب من اليسار دائمًا حتى بالواجهة العربية
const ltrInput = { textAlign: "left", writingDirection: "ltr" };

export default function LoginScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const l = useLogin();
  const registering = l.step === "register";

  return (
    <KeyboardAvoidingView className="flex-1 bg-background" behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="flex-1 justify-center gap-8 px-6">
          <View className="items-center gap-4">
            <Image source={require("../../../assets/logo.png")} className="size-32 rounded-full" />
            <View className="items-center gap-1">
              <Text weight="bold" className="text-[28px] leading-[46px]">
                {registering ? t("login.register.title") : t("login.welcome")}
              </Text>
              <Text className="text-center text-[16px] leading-6 text-muted-foreground">
                {registering ? t("login.register.subtitle") : t("login.subtitle")}
              </Text>
            </View>
          </View>

          <View className="gap-4">
            {l.step === "phone" ? (
              <>
                <Input
                  label={t("login.phone")}
                  value={l.phone}
                  onChangeText={l.setPhone}
                  keyboardType="phone-pad"
                  maxLength={11}
                  placeholder={t("login.phonePlaceholder")}
                  style={ltrInput}
                  error={l.error}
                />
                <Button title={t("login.sendCode")} onPress={l.sendCode} />
                <View className="flex-row items-center justify-center gap-2">
                  <ShieldCheck size={16} color="#5A6A8C" />
                  <Text className="text-[14px] text-muted-foreground">{t("login.demoDoctorHint")}</Text>
                </View>
              </>
            ) : null}

            {l.step === "code" ? (
              <>
                <Text className="text-center text-[16px] leading-6 text-muted-foreground">
                  {t("login.codeSentTo", { phone: l.phone })}
                </Text>
                <Input
                  label={t("login.code")}
                  value={l.code}
                  onChangeText={l.setCode}
                  keyboardType="number-pad"
                  maxLength={4}
                  placeholder="0000"
                  style={{ ...ltrInput, textAlign: "center", fontSize: 24 }}
                  error={l.error}
                />
                <Button title={t("login.verify")} onPress={l.verify} />
                <Button variant="ghost" title={t("login.changePhone")} onPress={l.changePhone} />
                <View className="flex-row items-center justify-center gap-2">
                  <ShieldCheck size={16} color="#5A6A8C" />
                  <Text className="text-[14px] text-muted-foreground">{t("login.demoHint")}</Text>
                </View>
              </>
            ) : null}

            {registering ? (
              <>
                <Input
                  label={t("family.name")}
                  value={l.name}
                  onChangeText={l.setName}
                  placeholder={t("family.namePlaceholder")}
                  error={l.errors.name}
                />
                <View className="gap-2">
                  <Text weight="medium" className="text-[15px]">
                    {t("family.gender")}
                  </Text>
                  <View className="flex-row gap-2">
                    {["male", "female"].map((g) => (
                      <Chip key={g} label={t(`gender.${g}`)} selected={l.gender === g} onPress={() => l.setGender(g)} className="flex-1" />
                    ))}
                  </View>
                  {l.errors.gender ? <Text className="text-[14px] leading-6 text-destructive">{l.errors.gender}</Text> : null}
                </View>
                <BirthDateInput label={t("family.birth")} value={l.birth} onChange={l.setBirth} error={l.errors.birthDate} />
                <Button title={t("login.register.submit")} onPress={l.createAccount} />
                <Button variant="ghost" title={t("login.changePhone")} onPress={l.changePhone} />
              </>
            ) : null}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
