import { useTranslation } from "react-i18next";
import { Pencil, Power, Trash2 } from "lucide-react";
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
import { roles } from "@/pages/admin/staff/schema";
import { Card } from "@/components/ui/card";

const findRole = (value) => roles.find((r) => r.value === value);

export default function StaffTable({ staff, pending, onEdit, onToggleActive, onDelete }) {
  const { t } = useTranslation("admin");
  return (
    <Card className="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-start w-12">#</TableHead>
            <TableHead className="text-start">{t("staff.table.member")}</TableHead>
            <TableHead className="text-start">{t("common:phone")}</TableHead>
            <TableHead className="text-start">{t("staff.table.role")}</TableHead>
            <TableHead className="text-start">{t("staff.table.status")}</TableHead>
            <TableHead className="text-start w-32">{t("staff.table.actions")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {staff.length === 0 && (
            <EmptyState
              colSpan={6}
              title={t("staff.table.emptyTitle")}
              description={t("staff.table.emptyDesc")}
            />
          )}
          {staff.map((member, index) => (
            <TableRow key={member.id}>
              <TableCell className="text-muted-foreground">{index + 1}</TableCell>
              <TableCell>
                <div className="font-semibold">{member.name}</div>
              </TableCell>
              <TableCell className="whitespace-nowrap text-sm">
                <span dir="ltr">{member.phone}</span>
              </TableCell>
              <TableCell>
                <Badge variant="outline">{findRole(member.role)?.label}</Badge>
                <div className="mt-1 text-xs text-muted-foreground">
                  {findRole(member.role)?.hint}
                </div>
                {member.role === "doctor" && !member.doctorId && (
                  <div className="mt-1 text-xs text-warning">{t("staff.table.noDoctorFile")}</div>
                )}
              </TableCell>
              <TableCell>
                {member.isActive ? (
                  <Badge className="bg-success/15 text-success">{t("staff.status.active")}</Badge>
                ) : (
                  <Badge className="bg-muted text-muted-foreground">
                    {t("staff.status.disabled")}
                  </Badge>
                )}
              </TableCell>
              <TableCell>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={member.isActive ? t("staff.table.disable") : t("staff.table.enable")}
                    disabled={pending}
                    onClick={() => onToggleActive(member)}
                  >
                    <Power className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t("staff.table.edit")}
                    onClick={() => onEdit(member)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t("staff.table.delete")}
                    className="text-destructive hover:text-destructive"
                    onClick={() => onDelete(member)}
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
