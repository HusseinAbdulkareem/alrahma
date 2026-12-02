import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import EmptyState from "@/components/ui-states/EmptyState";
import { genders } from "@/pages/reception/patients/schema";

const genderLabel = (value) => genders.find((g) => g.value === value)?.label;

const formatBirthDate = (iso) => {
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
};

export default function PatientsTable({ patients, onEdit }) {
  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-right w-12">#</TableHead>
            <TableHead className="text-right">المريض</TableHead>
            <TableHead className="text-right">الجنس</TableHead>
            <TableHead className="text-right">تاريخ الميلاد</TableHead>
            <TableHead className="text-right w-24">إجراءات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {patients.length === 0 && (
            <EmptyState
              colSpan={5}
              title="لا يوجد مرضى"
              description="جرّب اسم أو رقم ثاني، أو سجّل مريض جديد."
            />
          )}
          {patients.map((patient, index) => (
            <TableRow key={patient.id}>
              <TableCell className="text-muted-foreground">{index + 1}</TableCell>
              <TableCell>
                <div className="font-semibold">{patient.name}</div>
                <div className="text-xs text-muted-foreground" dir="ltr">
                  {patient.phone}
                </div>
              </TableCell>
              <TableCell>{genderLabel(patient.gender)}</TableCell>
              <TableCell className="text-sm">
                {formatBirthDate(patient.birthDate)}
              </TableCell>
              <TableCell>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="تعديل"
                  onClick={() => onEdit(patient)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
