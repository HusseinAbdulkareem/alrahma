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
import { categories } from "@/pages/admin/services/schema";

const categoryLabel = (value) => categories.find((c) => c.value === value)?.label;

const formatPrice = ({ price, currency }) =>
  currency === "USD"
    ? `$${price.toLocaleString("en-US")}`
    : `${price.toLocaleString("en-US")} د.ع`;

export default function ServicesTable({ services, onEdit, onDelete }) {
  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-right w-12">#</TableHead>
            <TableHead className="text-right">الخدمة</TableHead>
            <TableHead className="text-right">التصنيف</TableHead>
            <TableHead className="text-right">السعر</TableHead>
            <TableHead className="text-right">الحالة</TableHead>
            <TableHead className="text-right w-24">إجراءات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {services.length === 0 && (
            <EmptyState
              colSpan={6}
              title="لا توجد خدمات"
              description="أضف أول خدمة مع سعرها."
            />
          )}
          {services.map((service, index) => (
            <TableRow key={service.id}>
              <TableCell className="text-muted-foreground">{index + 1}</TableCell>
              <TableCell className="font-semibold">{service.name}</TableCell>
              <TableCell>
                <Badge variant="outline">{categoryLabel(service.category)}</Badge>
              </TableCell>
              <TableCell className="text-sm font-semibold">
                {formatPrice(service)}
              </TableCell>
              <TableCell>
                {service.isActive ? (
                  <Badge className="bg-success/15 text-success">فعّالة</Badge>
                ) : (
                  <Badge className="bg-muted text-muted-foreground">
                    غير فعّالة
                  </Badge>
                )}
              </TableCell>
              <TableCell>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="تعديل"
                    onClick={() => onEdit(service)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="حذف"
                    className="text-destructive hover:text-destructive"
                    onClick={() => onDelete(service)}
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
