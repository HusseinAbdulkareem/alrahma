import { KeyboardAvoidingView, Platform, View } from "react-native";
import { useTranslation } from "react-i18next";
import Screen from "@/components/ui/Screen";
import Text from "@/components/ui/Text";
import Input from "@/components/ui/Input";
import Chip from "@/components/ui/Chip";
import Button from "@/components/ui/Button";
import BirthDateInput from "@/components/ui/BirthDateInput";
import { RELATIONS } from "./schema";
import { useAddFamily } from "./useAddFamily";

function Field({ label, error, children }) {
  return (
    <View className="gap-2">
      <Text weight="medium" className="text-[15px]">
        {label}
      </Text>
      {children}
      {error ? <Text className="text-[14px] leading-6 text-destructive">{error}</Text> : null}
    </View>
  );
}

export default function AddFamilyScreen() {
  const { t } = useTranslation();
  const { form, errors, set, needsGender, pending, submit, close } = useAddFamily();

  return (
    <KeyboardAvoidingView className="flex-1 bg-background" behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Screen title={t("family.title")} subtitle={t("family.subtitle")} tabBarSpace={false}>
        <Input
          label={t("family.name")}
          value={form.name}
          onChangeText={set("name")}
          placeholder={t("family.namePlaceholder")}
          error={errors.name}
        />

        <Field label={t("family.relation")} error={errors.relation}>
          <View className="flex-row flex-wrap gap-2">
            {RELATIONS.map((r) => (
              <Chip key={r} label={t(`relation.${r}`)} selected={form.relation === r} onPress={() => set("relation")(r)} />
            ))}
          </View>
        </Field>

        {needsGender ? (
          <Field label={t("family.gender")} error={errors.gender}>
            <View className="flex-row gap-2">
              {["male", "female"].map((g) => (
                <Chip key={g} label={t(`gender.${g}`)} selected={form.gender === g} onPress={() => set("gender")(g)} className="flex-1" />
              ))}
            </View>
          </Field>
        ) : null}

        <BirthDateInput label={t("family.birth")} value={form.birth} onChange={set("birth")} error={errors.birthDate} />

        <View className="gap-3 pt-2">
          <Button title={t("family.save")} onPress={submit} loading={pending} />
          <Button variant="outline" title={t("common.cancel")} onPress={close} />
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}
