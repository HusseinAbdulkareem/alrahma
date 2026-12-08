import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export default function InitialAvatar({ name, className }) {
  return (
    <Avatar className={cn("size-10 rounded-lg", className)}>
      <AvatarFallback className="rounded-lg bg-primary/10 font-bold text-primary">{name.trim().charAt(0)}</AvatarFallback>
    </Avatar>
  );
}
