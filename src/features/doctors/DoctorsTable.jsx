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

const formatIQD = (amount) => `${amount.toLocaleString("en-US")} د.ع`;

export default function DoctorsTable({ doctors, branches, onEdit, onDelete }) {
  const branchName = (id) => branches.find((b) => b.id === id)?.name;

  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-right">الطبيب</TableHead>
            <TableHead className="text-right">الفروع</TableHead>
            <TableHead className="text-right">الكشفية</TableHead>
            <TableHead className="text-right">الحالة</TableHead>
            <TableHead className="text-right w-24">إجراءات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {doctors.length === 0 && (
            <EmptyState
              colSpan={5}
              title="لا يوجد أطباء"
              description="أضف أول طبيب للمجمع."
            />
          )}
          {doctors.map((doctor) => (
            <TableRow key={doctor.id}>
              <TableCell>
                <div className="font-semibold">{doctor.name}</div>
                <div className="text-xs text-muted-foreground">
                  {doctor.specialty} · <span dir="ltr">{doctor.phone}</span>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {doctor.branchIds.map((id) => (
                    <Badge key={id} variant="outline">
                      {branchName(id)}
                    </Badge>
                  ))}
                </div>
              </TableCell>
              <TableCell className="text-sm">
                <div>الكشفية: {formatIQD(doctor.consultationFee)}</div>
                <div className="text-muted-foreground">
                  حصة المجمع: {formatIQD(doctor.clinicShare)}
                </div>
              </TableCell>
              <TableCell>
                {doctor.isActive ? (
                  <Badge className="bg-success/15 text-success">فعّال</Badge>
                ) : (
                  <Badge className="bg-muted text-muted-foreground">
                    غير فعّال
                  </Badge>
                )}
              </TableCell>
              <TableCell>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="تعديل"
                    onClick={() => onEdit(doctor)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="حذف"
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
    </div>
  );
}
