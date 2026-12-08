import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export default function NoShowList({ patients }) {
  const { t } = useTranslation("admin");
  return (
    <Card className="overflow-hidden">
      <div className="border-b px-4 py-3 font-semibold">{t("home.noShow.title")}</div>
      <ul className="divide-y">
        {patients.length === 0 && (
          <li className="px-4 py-6 text-center text-sm text-muted-foreground">
            {t("home.noShow.empty")}
          </li>
        )}
        {patients.map((patient) => (
          <li
            key={patient.id}
            className="flex items-center justify-between gap-3 px-4 py-3"
          >
            <div>
              <div className="font-semibold">{patient.name}</div>
              <div className="text-xs text-muted-foreground" dir="ltr">
                {patient.phone}
              </div>
            </div>
            <Badge className="bg-destructive/10 text-destructive">
              {t("home.noShow.missed", { count: patient.missed })}
            </Badge>
          </li>
        ))}
      </ul>
    </Card>
  );
}
