import { View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { ExternalLink, FileText, FlaskConical } from "lucide-react-native";
import Screen from "@/components/ui/Screen";
import Text from "@/components/ui/Text";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import QueryState from "@/components/ui/QueryState";
import { formatDate } from "@/lib/dates";
import { openFile } from "@/lib/files";
import { useApi, useFamily } from "@/lib/query";

function Result({ result, onOpenFile }) {
  const { t } = useTranslation();
  const { value, fileName, kind, unit, min, max } = result;
  const number = kind === "number" && value !== "" && value != null;
  const level = min != null && Number(value) < min ? "low" : max != null && Number(value) > max ? "high" : "normal";
  const range = min != null && max != null ? `${min} – ${max}` : min != null ? `≥ ${min}` : max != null ? `≤ ${max}` : null;

  return (
    <View className="items-center gap-3">
      {number ? (
        <>
          <Text className="text-[15px] text-muted-foreground">{t("file.lab.value")}</Text>
          <View className="flex-row items-end gap-2">
            <Text weight="bold" className="text-[44px] leading-[52px]">
              {value}
            </Text>
            <Text className="mb-2 text-[16px] text-muted-foreground" style={{ writingDirection: "ltr" }}>
              {unit}
            </Text>
          </View>
          {range ? (
            <>
              <Badge tone={level === "normal" ? "success" : "danger"} label={t(`file.lab.${level}`)} className="self-center" />
              <Text className="text-[15px] text-muted-foreground">
                {t("file.lab.normalRange")}: {range} {unit}
              </Text>
            </>
          ) : null}
        </>
      ) : null}
      {!number && value ? (
        <Text weight="medium" className="text-center text-[17px] leading-7">
          {value}
        </Text>
      ) : null}
      {fileName ? (
        <View className="items-center gap-2">
          <FileText size={28} color="#1F4FB7" />
          <Text className="text-[15px] text-muted-foreground">{t("file.lab.attachment")}</Text>
          <Button variant="outline" size="md" icon={<ExternalLink size={18} color="#141C34" />} title={t("file.lab.open")} onPress={onOpenFile} />
        </View>
      ) : null}
    </View>
  );
}

export default function LabResultScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { patientId, id } = useLocalSearchParams();
  const family = useFamily();
  const query = useApi(`patient/file/${patientId}`);
  const patient = family.data?.find((p) => String(p.patientId) === String(patientId));
  const lab = query.data?.labs.find((l) => String(l.id) === String(id));

  return (
    <Screen
      title={lab?.testName}
      subtitle={lab && patient ? `${patient.name} · ${formatDate(lab.requestedAt)}` : undefined}
      tabBarSpace={false}
    >
      <QueryState queries={[query, family]}>
        {() =>
          lab ? (
            <>
              <Card className="items-center gap-3 py-6">
                <View className="size-16 items-center justify-center rounded-2xl bg-success/10">
                  <FlaskConical size={32} color="#116940" />
                </View>
                {lab.result ? (
                  <Result result={lab.result} onOpenFile={() => openFile(`patient/file/${patientId}/labs/${lab.id}`, lab.result.fileName)} />
                ) : (
                  <Text className="px-4 text-center text-[16px] leading-7 text-muted-foreground">{t("file.lab.pendingMsg")}</Text>
                )}
              </Card>
              <Button variant="outline" title={t("common.back")} onPress={() => router.back()} />
            </>
          ) : null
        }
      </QueryState>
    </Screen>
  );
}
