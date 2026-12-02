import { Badge } from "@/components/ui/badge";

export default function NoShowList({ patients }) {
  return (
    <div className="rounded-lg border bg-card">
      <div className="border-b px-4 py-3 font-semibold">الأكثر غيابًا</div>
      <ul className="divide-y">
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
              غاب {patient.missed} مرات
            </Badge>
          </li>
        ))}
      </ul>
    </div>
  );
}
