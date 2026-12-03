import { Inbox } from "lucide-react";
import { useTranslation } from "react-i18next";
import { TableRow, TableCell } from "@/components/ui/table";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export default function EmptyState({
  colSpan = 10,
  title,
  description,
}) {
  const { t } = useTranslation();
  return (
    <TableRow>
      <TableCell colSpan={colSpan} className="p-0">
        <Empty className="py-10 md:py-10">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Inbox />
            </EmptyMedia>
            <EmptyTitle>{title ?? t("empty.title")}</EmptyTitle>
            <EmptyDescription>{description ?? t("empty.description")}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </TableCell>
    </TableRow>
  );
}
