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

const findRole = (value) => roles.find((r) => r.value === value);

export default function StaffTable({ staff, onEdit, onToggleActive, onDelete }) {
  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-right w-12">#</TableHead>
            <TableHead className="text-right">الموظف</TableHead>
            <TableHead className="text-right">الدور</TableHead>
            <TableHead className="text-right">الحالة</TableHead>
            <TableHead className="text-right w-32">إجراءات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {staff.length === 0 && (
            <EmptyState
              colSpan={5}
              title="لا يوجد موظفون"
              description="أضف أول حساب موظف."
            />
          )}
          {staff.map((member, index) => (
            <TableRow key={member.id}>
              <TableCell className="text-muted-foreground">{index + 1}</TableCell>
              <TableCell>
                <div className="font-semibold">{member.name}</div>
                <div className="text-xs text-muted-foreground" dir="ltr">
                  {member.phone}
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="outline">{findRole(member.role)?.label}</Badge>
                <div className="mt-1 text-xs text-muted-foreground">
                  {findRole(member.role)?.hint}
                </div>
              </TableCell>
              <TableCell>
                {member.isActive ? (
                  <Badge className="bg-success/15 text-success">فعّال</Badge>
                ) : (
                  <Badge className="bg-muted text-muted-foreground">
                    معطّل
                  </Badge>
                )}
              </TableCell>
              <TableCell>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={member.isActive ? "تعطيل" : "تفعيل"}
                    onClick={() => onToggleActive(member)}
                  >
                    <Power className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="تعديل"
                    onClick={() => onEdit(member)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="حذف"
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
    </div>
  );
}
