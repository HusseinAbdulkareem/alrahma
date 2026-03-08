import { Inbox, Sparkles } from "lucide-react";
import { TableRow, TableCell } from "@/components/ui/table";

export default function EmptyState() {
  return (
    <TableRow key="empty-state">
      <TableCell colSpan={10} className="text-center py-14">
        <div className="flex flex-col items-center justify-center gap-5 px-4">
          <div className="relative flex flex-col items-center">
            <Inbox
              className="h-14 w-14 text-primary/60 mb-2"
              strokeWidth={1.5}
            />
            <Sparkles className="h-5 w-5 text-primary absolute -top-2 -right-3 animate-bounce" />
          </div>
          <h3 className="text-xl font-bold text-foreground mb-1">
            لا توجد نتائج
          </h3>
          <p className="text-base text-muted-foreground">
            لم يتم العثور على أي عناصر. جرب إضافة عنصر جديد أو تغيير معايير
            البحث.
          </p>
          <div className="flex items-center gap-2 mt-3">
            <div className="h-px w-10 bg-gradient-to-r from-transparent to-primary/30" />
            <div className="h-1 w-1 rounded-full bg-primary/50" />
            <div className="h-px w-10 bg-gradient-to-l from-transparent to-primary/30" />
          </div>
        </div>
      </TableCell>
    </TableRow>
  );
}
