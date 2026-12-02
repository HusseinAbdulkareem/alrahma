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

export default function BranchesTable({ branches, onEdit, onDelete }) {
  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-right">الفرع</TableHead>
            <TableHead className="text-right">العنوان</TableHead>
            <TableHead className="text-right">الحالة</TableHead>
            <TableHead className="text-right w-24">إجراءات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {branches.length === 0 && (
            <EmptyState
              colSpan={4}
              title="لا توجد فروع"
              description="أضف أول فرع للمجمع."
            />
          )}
          {branches.map((branch) => (
            <TableRow key={branch.id}>
              <TableCell>
                <div className="font-semibold">{branch.name}</div>
                <div className="text-xs text-muted-foreground" dir="ltr">
                  {branch.phone}
                </div>
              </TableCell>
              <TableCell className="text-sm">{branch.address}</TableCell>
              <TableCell>
                {branch.isActive ? (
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
                    onClick={() => onEdit(branch)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="حذف"
                    className="text-destructive hover:text-destructive"
                    onClick={() => onDelete(branch)}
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
