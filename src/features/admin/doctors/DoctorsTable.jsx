import { useTranslation } from "react-i18next";
import { Pencil, Trash2 } from "lucide-react";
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
import { formatIQD } from "@/lib/utils";
import { Card } from "@/components/ui/card";

export default function DoctorsTable({ doctors, onEdit, onDelete }) {
  const { t } = useTranslation("admin");
  return (
    <Card className="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-start w-12">#</TableHead>
            <TableHead className="text-start">{t("doctors.table.doctor")}</TableHead>
            <TableHead className="text-start">{t("common:phone")}</TableHead>
            <TableHead className="text-start">{t("doctors.table.fee")}</TableHead>
            <TableHead className="text-start">{t("doctors.table.status")}</TableHead>
            <TableHead className="text-start w-24">{t("doctors.table.actions")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {doctors.length === 0 && (
            <EmptyState
              colSpan={6}
              title={t("doctors.table.emptyTitle")}
              description={t("doctors.table.emptyDesc")}
            />
          )}
          {doctors.map((doctor, index) => (
            <TableRow key={doctor.id}>
              <TableCell className="text-muted-foreground">{index + 1}</TableCell>
              <TableCell>
                <div className="font-semibold">{doctor.name}</div>
                <div className="text-xs text-muted-foreground">{doctor.specialty}</div>
              </TableCell>
              <TableCell className="whitespace-nowrap text-sm">
                <span dir="ltr">{doctor.phone}</span>
              </TableCell>
              <TableCell className="text-sm">
                <div>{t("doctors.table.feeLine", { amount: formatIQD(doctor.consultationFee) })}</div>
                <div className="text-muted-foreground">
                  {t("doctors.table.shareLine", { amount: formatIQD(doctor.clinicShare) })}
                </div>
                <div className="text-muted-foreground">
                  {t("doctors.table.durationLine", { newMin: doctor.newVisitMinutes, followMin: doctor.followUpMinutes })}
                </div>
              </TableCell>
              <TableCell>
                {doctor.isActive ? (
                  <Badge className="bg-success/15 text-success">{t("doctors.status.active")}</Badge>
                ) : (
                  <Badge className="bg-muted text-muted-foreground">
                    {t("doctors.status.inactive")}
                  </Badge>
                )}
                {!doctor.hasLogin && (
                  <div className="mt-1 text-xs text-muted-foreground">
                    {t("doctors.table.noLogin")}
                  </div>
                )}
              </TableCell>
              <TableCell>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t("doctors.table.edit")}
                    onClick={() => onEdit(doctor)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t("doctors.table.delete")}
                    className="text-destructive hover:text-destructive"
                    onClick={() => onDelete(doctor)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
