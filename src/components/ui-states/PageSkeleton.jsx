import { Skeleton } from "@/components/ui/skeleton";
import TableSkeleton from "@/components/ui-states/TableSkeleton";

export default function PageSkeleton() {
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-24" />
        </div>
        <Skeleton className="h-9 w-32" />
      </div>

      {/* Table */}
      <TableSkeleton cols={6} rows={5} />
    </div>
  );
}
