import { useTranslation } from "react-i18next";
import { Pencil, Unlink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
import TablePagination from "@/components/shared/TablePagination";
import { genders } from "@/pages/reception/patients/schema";
import { Card } from "@/components/ui/card";

const genderLabel = (value) => genders.find((g) => g.value === value)?.label;

const formatBirthDate = (iso) => {
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
};

export default function PatientsTable({ patients, pager, onEdit, onUnlink }) {
  const { t } = useTranslation("reception");
  return (
    <Card className="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-start w-12">#</TableHead>
            <TableHead className="text-start">{t("patients.table.patient")}</TableHead>
            <TableHead className="text-start">{t("common:phone")}</TableHead>
            <TableHead className="text-start">{t("patients.table.gender")}</TableHead>
            <TableHead className="text-start">{t("patients.table.birth")}</TableHead>
            <TableHead className="text-start w-24">{t("patients.table.actions")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {patients.length === 0 && (
            <EmptyState
              colSpan={6}
              title={t("patients.table.emptyTitle")}
              description={t("patients.table.emptyDesc")}
            />
          )}
          {patients.map((patient, index) => (
            <TableRow key={patient.id}>
              <TableCell className="text-muted-foreground">{pager.offset + index + 1}</TableCell>
              <TableCell>
                <div className="font-semibold">{patient.name}</div>
                {patient.noShowCount > 0 && (
                  <Badge className="bg-destructive/10 text-destructive">
                    {t("patients.table.noShows", { count: patient.noShowCount })}
                  </Badge>
                )}
              </TableCell>
              <TableCell className="whitespace-nowrap text-sm">
                <span dir="ltr">{patient.phone}</span>
              </TableCell>
              <TableCell>{genderLabel(patient.gender)}</TableCell>
              <TableCell className="text-sm">
                {formatBirthDate(patient.birthDate)}
              </TableCell>
              <TableCell>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t("patients.table.edit")}
                  onClick={() => onEdit(patient)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                {patient.hasAccount && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive"
                    aria-label={t("patients.table.unlink")}
                    title={t("patients.table.unlink")}
                    onClick={() => onUnlink(patient)}
                  >
                    <Unlink className="h-4 w-4" />
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <TablePagination pager={pager} />
    </Card>
  );
}
