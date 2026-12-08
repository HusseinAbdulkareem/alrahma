import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const TONES = {
  booked: "bg-primary/10 text-primary",
  waiting: "bg-warning/15 text-warning",
  inConsult: "bg-secondary text-secondary-foreground",
  done: "bg-success/10 text-success",
  success: "bg-success/10 text-success",
  cancelled: "bg-muted text-muted-foreground",
  noShow: "bg-destructive/10 text-destructive",
  danger: "bg-destructive/10 text-destructive",
  pendingPayment: "bg-warning/15 text-warning",
  needsRebook: "bg-destructive/10 text-destructive",
};

export default function StatusBadge({ tone, className, children }) {
  return (
    <Badge variant="outline" className={cn("shrink-0 border-transparent", TONES[tone], className)}>
      {children}
    </Badge>
  );
}
