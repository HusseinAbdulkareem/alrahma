import { Inbox } from "lucide-react";
import { TableRow, TableCell } from "@/components/ui/table";

export default function EmptyState({
  colSpan = 10,
  title = "لا توجد نتائج",
  description = "لم يتم العثور على أي عناصر.",
}) {
  return (
    <TableRow>
      <TableCell colSpan={colSpan} className="py-14 text-center">
        <div className="flex flex-col items-center gap-2 px-4">
          <Inbox className="h-12 w-12 text-primary/60" strokeWidth={1.5} />
          <h3 className="text-lg font-bold">{title}</h3>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </TableCell>
    </TableRow>
  );
}
