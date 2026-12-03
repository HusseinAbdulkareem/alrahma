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
import { categories } from "@/pages/admin/services/schema";
import { Card } from "@/components/ui/card";

const categoryLabel = (value) => categories.find((c) => c.value === value)?.label;

const formatPrice = ({ price, currency }) =>
  currency === "USD"
    ? `$${price.toLocaleString("en-US")}`
    : formatIQD(price);

export default function ServicesTable({ services, onEdit, onDelete }) {
  const { t } = useTranslation("admin");
  return (
    <Card className="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-start w-12">#</TableHead>
            <TableHead className="text-start">{t("services.table.service")}</TableHead>
            <TableHead className="text-start">{t("services.table.category")}</TableHead>
            <TableHead className="text-start">{t("services.table.price")}</TableHead>
            <TableHead className="text-start">{t("services.table.status")}</TableHead>
            <TableHead className="text-start w-24">{t("services.table.actions")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {services.length === 0 && (
            <EmptyState
              colSpan={6}
              title={t("services.table.emptyTitle")}
              description={t("services.table.emptyDesc")}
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
                  <Badge className="bg-success/15 text-success">{t("services.status.active")}</Badge>
                ) : (
                  <Badge className="bg-muted text-muted-foreground">
                    {t("services.status.inactive")}
                  </Badge>
                )}
              </TableCell>
              <TableCell>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t("services.table.edit")}
                    onClick={() => onEdit(service)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t("services.table.delete")}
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
    </Card>
  );
}
