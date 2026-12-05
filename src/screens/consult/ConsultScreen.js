import { KeyboardAvoidingView, Platform, Pressable, View } from "react-native";
import { useTranslation } from "react-i18next";
import { History, Plus, X } from "lucide-react-native";
import Screen from "@/components/ui/Screen";
import Text from "@/components/ui/Text";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Chip from "@/components/ui/Chip";
import Button from "@/components/ui/Button";
import Section from "@/components/ui/Section";
import { formatDate } from "@/lib/dates";
import { useConsult } from "./useConsult";

const ltr = { writingDirection: "ltr", textAlign: "left" };

export default function ConsultScreen() {
  const { t } = useTranslation();
  const c = useConsult();
  if (!c.patient) return null;

  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Screen
        title={c.patient.name}
        subtitle={`${t(`gender.${c.patient.gender}`)} · ${t("common.yearsOld", { age: c.age })} · ${t(`appointments.visitType.${c.visitType}`)}`}
        tabBarSpace={false}
        scrollRef={c.scrollRef}
      >
        <Section title={t("doctor.consult.history")}>
          {c.history.length === 0 ? (
            <Card>
              <Text className="text-[15px] text-muted-foreground">{t("doctor.consult.noHistory")}</Text>
            </Card>
          ) : (
            c.history.map((v) => (
              <Card key={v.id} className="gap-1">
                <View className="flex-row items-center gap-2">
                  <History size={16} color="#5A6A8C" />
                  <Text className="text-[14px] text-muted-foreground">
                    {formatDate(v.date)} · {v.doctor}
                  </Text>
                </View>
                <Text weight="bold" className="text-[16px] leading-6">
                  {v.diagnosis}
                </Text>
                {v.notes ? <Text className="text-[14px] leading-5 text-muted-foreground">{v.notes}</Text> : null}
              </Card>
            ))
          )}
        </Section>

        <Section title={t("doctor.consult.exam")}>
          <Input label={t("doctor.consult.complaint")} value={c.form.complaint} onChangeText={(v) => c.setField("complaint", v)} />
          <Input
            label={t("doctor.consult.diagnosis")}
            value={c.form.diagnosis}
            onChangeText={(v) => c.setField("diagnosis", v)}
            error={c.errors.diagnosis}
          />
          <Input label={t("doctor.consult.notes")} value={c.form.notes} onChangeText={(v) => c.setField("notes", v)} />
        </Section>

        <Section title={t("doctor.consult.prescription")}>
          {c.form.items.map((item, index) => (
            <Card key={item.key} className="gap-3">
              <View className="flex-row items-start gap-2">
                <View className="flex-1">
                  <Input
                    placeholder={t("doctor.consult.drugName")}
                    value={item.name}
                    onChangeText={(v) => c.setItem(item.key, "name", v)}
                    style={ltr}
                    autoCapitalize="none"
                    error={c.errors[`items.${index}.name`]}
                  />
                </View>
                {c.form.items.length > 1 ? (
                  <Pressable
                    onPress={() => c.removeItem(item.key)}
                    accessibilityRole="button"
                    accessibilityLabel={t("doctor.consult.removeDrug")}
                    hitSlop={8}
                    className="size-[52px] items-center justify-center rounded-xl active:bg-muted"
                  >
                    <X size={22} color="#5A6A8C" />
                  </Pressable>
                ) : null}
              </View>
              <View className="flex-row gap-3">
                <View className="flex-[2]">
                  <Input placeholder={t("doctor.consult.dose")} value={item.dose} onChangeText={(v) => c.setItem(item.key, "dose", v)} />
                </View>
                <View className="flex-1">
                  <Input
                    placeholder={t("doctor.consult.qty")}
                    value={item.qty}
                    onChangeText={(v) => c.setItem(item.key, "qty", v.replace(/\D/g, ""))}
                    keyboardType="number-pad"
                    maxLength={3}
                    style={{ textAlign: "center" }}
                    error={c.errors[`items.${index}.qty`]}
                  />
                </View>
              </View>
            </Card>
          ))}
          <Button variant="soft" icon={<Plus size={20} color="#1F4FB7" />} title={t("doctor.consult.addDrug")} onPress={c.addItem} />
        </Section>

        <Section title={t("doctor.consult.tests")}>
          <View className="flex-row flex-wrap gap-2">
            {c.tests.map((test) => (
              <Chip key={test.id} label={test.name} selected={c.form.testIds.includes(test.id)} onPress={() => c.toggleTest(test.id)} />
            ))}
          </View>
        </Section>

        <View className="gap-3">
          <Button title={t("doctor.consult.finish")} onPress={c.submit} />
          <Button variant="outline" title={t("doctor.consult.later")} onPress={c.close} />
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}
