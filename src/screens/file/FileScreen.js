import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { ClipboardList, FlaskConical, Pill, Stethoscope } from "lucide-react-native";
import Screen from "@/components/ui/Screen";
import Text from "@/components/ui/Text";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Segmented from "@/components/ui/Segmented";
import Chevron from "@/components/ui/Chevron";
import EmptyState from "@/components/ui/EmptyState";
import PersonChips from "@/components/domain/PersonChips";
import QueryState from "@/components/ui/QueryState";
import { formatDate, today } from "@/lib/dates";
import { useFile } from "./useFile";

function VisitCard({ visit }) {
  const { t } = useTranslation();
  return (
    <Card className="gap-2">
      <View className="flex-row items-center gap-2">
        <Stethoscope size={18} color="#1F4FB7" />
        <Text className="text-[15px] text-muted-foreground">{formatDate(visit.date)}</Text>
      </View>
      <Text weight="bold" className="text-[18px] leading-7">
        {visit.diagnosis}
      </Text>
      <Text className="text-[15px] text-muted-foreground">
        {t("file.diagnosis")} · {visit.doctor}
      </Text>
    </Card>
  );
}

function PrescriptionCard({ rx }) {
  const { t } = useTranslation();
  const dispensed = !!rx.dispensedAt;
  const expired = !dispensed && rx.validUntil < today();
  const badge = dispensed
    ? t("file.rx.dispensed", { date: formatDate(rx.dispensedAt) })
    : expired
      ? t("file.rx.expired")
      : rx.partial
        ? t("file.rx.partial", { date: formatDate(rx.validUntil) })
        : t("file.rx.valid", { date: formatDate(rx.validUntil) });
  const tone = dispensed ? "done" : expired ? "danger" : rx.partial ? "waiting" : "success";
  return (
    <Card className="gap-3">
      <View className="flex-row items-start justify-between gap-2">
        <View className="flex-1">
          <Text weight="bold" className="text-[17px] leading-7">
            {rx.doctor}
          </Text>
          <Text className="text-[14px] text-muted-foreground">{t("file.rx.issued", { date: formatDate(rx.issuedAt) })}</Text>
        </View>
        <Badge tone={tone} label={badge} />
      </View>
      <View className="gap-2">
        {rx.items.map((item, index) => (
          <View key={index} className="flex-row items-start gap-3 rounded-xl bg-muted/70 p-3">
            <Pill size={20} color="#1F4FB7" />
            <View className="flex-1">
              <Text weight="bold" className="text-[16px] leading-6" style={{ writingDirection: "ltr", textAlign: "left" }}>
                {item.name}
              </Text>
              <Text className="text-[14px] leading-6 text-muted-foreground">
                {t("file.rx.dose")}: {item.dose} · {t("file.rx.qty")}: {item.qty}
                {rx.partial || dispensed ? ` · ${t("file.rx.given")}: ${item.dispensedQty}` : ""}
              </Text>
            </View>
          </View>
        ))}
      </View>
      <Text className="text-[13px] leading-5 text-muted-foreground">{t("file.rx.hint")}</Text>
    </Card>
  );
}

function LabCard({ lab, onPress }) {
  const { t } = useTranslation();
  const ready = lab.status === "confirmed";
  return (
    <Card onPress={ready ? onPress : undefined} className="flex-row items-center gap-3">
      <View className={`size-12 items-center justify-center rounded-xl ${ready ? "bg-success/10" : "bg-muted"}`}>
        <FlaskConical size={24} color={ready ? "#116940" : "#5A6A8C"} />
      </View>
      <View className="flex-1 gap-0.5">
        <Text weight="bold" className="text-[17px] leading-7">
          {lab.testName}
        </Text>
        <Text className="text-[14px] text-muted-foreground">{t("file.lab.requestedAt", { date: formatDate(lab.requestedAt) })}</Text>
        <Badge tone={ready ? "success" : "waiting"} label={ready ? t("file.lab.ready") : t("file.lab.pending")} />
      </View>
      {ready ? <Chevron /> : null}
    </Card>
  );
}

export default function FileScreen() {
  const { t } = useTranslation();
  const { familyQuery, query, patientId, setPatientId, tab, setTab, visits, prescriptions, labs, patient, openLab } = useFile();

  return (
    <Screen title={t("file.title")} subtitle={patient ? `${t("file.forWho")} ${patient.name}` : undefined}>
      {!patient ? (
        <QueryState queries={familyQuery}>{() => null}</QueryState>
      ) : (
        <>
      <PersonChips value={patientId} onChange={setPatientId} />
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: "visits", label: t("file.visits") },
          { value: "prescriptions", label: t("file.prescriptions") },
          { value: "labs", label: t("file.labs") },
        ]}
      />

      <QueryState queries={query}>
        {() => (
          <>
      {tab === "visits" &&
        (visits.length === 0 ? (
          <EmptyState icon={<ClipboardList size={28} color="#5A6A8C" />} title={t("file.noVisits")} />
        ) : (
          visits.map((v) => <VisitCard key={v.id} visit={v} />)
        ))}

      {tab === "prescriptions" &&
        (prescriptions.length === 0 ? (
          <EmptyState icon={<Pill size={28} color="#5A6A8C" />} title={t("file.noPrescriptions")} />
        ) : (
          prescriptions.map((p) => <PrescriptionCard key={p.id} rx={p} />)
        ))}

      {tab === "labs" &&
        (labs.length === 0 ? (
          <EmptyState icon={<FlaskConical size={28} color="#5A6A8C" />} title={t("file.noLabs")} />
        ) : (
          labs.map((l) => <LabCard key={l.id} lab={l} onPress={() => openLab(l)} />)
        ))}
          </>
        )}
      </QueryState>
        </>
      )}
    </Screen>
  );
}
