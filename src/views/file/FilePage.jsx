"use client";

import { ClipboardList, FlaskConical, Pill } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import LabResultDialog from "@/components/domain/LabResultDialog";
import ChoiceGroup from "@/components/shared/ChoiceGroup";
import EmptyCard from "@/components/shared/EmptyCard";
import PageHeader from "@/components/shared/PageHeader";
import QueryState from "@/components/shared/QueryState";
import LabCard from "@/features/file/LabCard";
import PrescriptionCard from "@/features/file/PrescriptionCard";
import VisitCard from "@/features/file/VisitCard";
import { useFile } from "./useFile";

export default function FilePage() {
  const { t, i18n } = useTranslation();
  const f = useFile();

  const tabs = [
    { value: "visits", rows: f.visits, icon: ClipboardList, empty: "file.noVisits", render: (v) => <VisitCard key={v.id} visit={v} /> },
    { value: "prescriptions", rows: f.prescriptions, icon: Pill, empty: "file.noPrescriptions", render: (p) => <PrescriptionCard key={p.id} rx={p} /> },
    { value: "labs", rows: f.labs, icon: FlaskConical, empty: "file.noLabs", render: (l) => <LabCard key={l.id} lab={l} onOpen={f.setLab} /> },
  ];

  if (!f.patient) return <QueryState queries={f.familyQuery}>{() => null}</QueryState>;

  return (
    <>
      <PageHeader title={t("file.title")} subtitle={`${t("file.forWho")} ${f.patient.name}`} />
      <ChoiceGroup
        value={f.patientId}
        onChange={f.setPatientId}
        options={f.family.map((m) => ({
          value: m.patientId,
          label: m.relation === "self" ? t("relation.self") : m.name.split(" ")[0],
        }))}
      />
      <QueryState queries={f.query}>
        {() => (
          <Tabs defaultValue="visits" dir={i18n.dir()}>
            <TabsList className="grid w-full grid-cols-3">
              {tabs.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value}>
                  {t(`file.${tab.value}`)}
                </TabsTrigger>
              ))}
            </TabsList>
            {tabs.map((tab) => (
              <TabsContent key={tab.value} value={tab.value}>
                {tab.rows.length === 0 ? (
                  <EmptyCard icon={tab.icon} title={t(tab.empty)} />
                ) : (
                  <div className="space-y-3">{tab.rows.map(tab.render)}</div>
                )}
              </TabsContent>
            ))}
          </Tabs>
        )}
      </QueryState>
      <LabResultDialog lab={f.lab} patient={f.patient} onClose={() => f.setLab(null)} />
    </>
  );
}
