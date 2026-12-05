import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { FlaskConical, Pill, Stethoscope } from "lucide-react-native";
import Screen from "@/components/ui/Screen";
import Text from "@/components/ui/Text";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Segmented from "@/components/ui/Segmented";
import EmptyState from "@/components/ui/EmptyState";
import { TODAY } from "@/data";
import { formatDate } from "@/lib/dates";
import { usePatientFile } from "./usePatientFile";

function VisitCard({ visit }) {
  return (
    <Card className="gap-1">
      <View className="flex-row items-center gap-2">
        <Stethoscope size={18} color="#1F4FB7" />
        <Text className="text-[14px] text-muted-foreground">
          {formatDate(visit.date)} · {visit.doctor}
        </Text>
      </View>
      <Text weight="bold" className="text-[17px] leading-7">
        {visit.diagnosis}
      </Text>
      {visit.notes ? <Text className="text-[14px] leading-5 text-muted-foreground">{visit.notes}</Text> : null}
    </Card>
  );
}

function RxCard({ rx }) {
  const { t } = useTranslation();
  const expired = rx.validUntil < TODAY;
  return (
    <Card className="gap-3">
      <View className="flex-row items-start justify-between gap-2">
        <View className="flex-1">
          <Text weight="bold" className="text-[16px] leading-6">
            {t("doctor.file.rxNo", { id: rx.id })}
          </Text>
          <Text className="text-[14px] text-muted-foreground">
            {formatDate(rx.issuedAt)} · {rx.doctor}
          </Text>
        </View>
        <Badge
          tone={rx.dispensedAt ? "success" : expired ? "danger" : "neutral"}
          label={rx.dispensedAt ? t("doctor.file.dispensed") : expired ? t("file.rx.expired") : t("doctor.file.notDispensed")}
        />
      </View>
      {rx.items.map((item) => (
        <View key={item.id} className="flex-row items-start gap-3 rounded-xl bg-muted/70 p-3">
          <Pill size={20} color="#1F4FB7" />
          <View className="flex-1">
            <Text weight="bold" className="text-[16px] leading-6" style={{ writingDirection: "ltr", textAlign: "left" }}>
              {item.name}
            </Text>
            <Text className="text-[14px] leading-6 text-muted-foreground">
              {t("file.rx.dose")}: {item.dose} · {t("file.rx.qty")}: {item.qty}
            </Text>
          </View>
        </View>
      ))}
    </Card>
  );
}

// النتيجة تظهر فقط بعد اعتماد المختبر (نفس قاعدة المريض)
function LabCard({ lab }) {
  const { t } = useTranslation();
  const cfg = lab.test.result;
  const ready = lab.status === "confirmed";
  const value = lab.result?.value;
  const numeric = ready && cfg.kind === "number" && value !== "" && value != null;
  const abnormal = numeric && (Number(value) < cfg.min || Number(value) > cfg.max);
  return (
    <Card className="gap-1">
      <View className="flex-row items-center justify-between gap-2">
        <View className="flex-row items-center gap-2">
          <FlaskConical size={18} color="#1F4FB7" />
          <Text weight="bold" className="text-[17px] leading-7">
            {lab.test.name}
          </Text>
        </View>
        <Badge tone={ready ? "success" : "waiting"} label={ready ? t("file.lab.ready") : t("file.lab.pending")} />
      </View>
      <Text className="text-[14px] text-muted-foreground">{t("file.lab.requestedAt", { date: formatDate(lab.requestedAt) })}</Text>
      {numeric ? (
        <Text weight="medium" className={`text-[16px] ${abnormal ? "text-destructive" : "text-foreground"}`}>
          {t("file.lab.value")}: {value} {cfg.unit} {abnormal ? `· ${Number(value) < cfg.min ? t("file.lab.low") : t("file.lab.high")}` : ""}
        </Text>
      ) : null}
    </Card>
  );
}

export default function PatientFileScreen() {
  const { t } = useTranslation();
  const f = usePatientFile();
  if (!f.patient) return null;

  return (
    <Screen
      title={f.patient.name}
      subtitle={`${t(`gender.${f.patient.gender}`)} · ${t("common.yearsOld", { age: f.age })} · ${f.patient.phone}`}
      tabBarSpace={false}
    >
      <Segmented
        value={f.tab}
        onChange={f.setTab}
        options={[
          { value: "visits", label: t("file.visits") },
          { value: "prescriptions", label: t("file.prescriptions") },
          { value: "labs", label: t("file.labs") },
        ]}
      />
      {f.tab === "visits" &&
        (f.visits.length === 0 ? <EmptyState title={t("file.noVisits")} /> : f.visits.map((v) => <VisitCard key={v.id} visit={v} />))}
      {f.tab === "prescriptions" &&
        (f.prescriptions.length === 0 ? <EmptyState title={t("file.noPrescriptions")} /> : f.prescriptions.map((p) => <RxCard key={p.id} rx={p} />))}
      {f.tab === "labs" &&
        (f.labs.length === 0 ? <EmptyState title={t("file.noLabs")} /> : f.labs.map((l) => <LabCard key={l.id} lab={l} />))}
      <Button variant="outline" title={t("common.back")} onPress={f.back} />
    </Screen>
  );
}
