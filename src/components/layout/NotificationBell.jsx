import { Bell } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useNotifications } from "@/hooks/useNotifications";
import { cn, formatDateTime } from "@/lib/utils";

export default function NotificationBell() {
  const { t, i18n } = useTranslation();
  const { items, unread, read, readAll } = useNotifications();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={t("notifications.open", { count: unread })}
        >
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute -top-0.5 end-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-white">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0" dir={i18n.dir()}>
        <div className="flex items-center justify-between border-b px-3 py-2">
          <span className="font-semibold">{t("notifications.title")}</span>
          {unread > 0 && (
            <Button variant="ghost" size="sm" onClick={readAll}>
              {t("notifications.readAll")}
            </Button>
          )}
        </div>
        <div className="max-h-96 overflow-y-auto">
          {items.length === 0 && (
            <p className="p-4 text-center text-sm text-muted-foreground">{t("notifications.empty")}</p>
          )}
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => !item.readAt && read(item.id)}
              className={cn(
                "block w-full border-b px-3 py-2 text-start last:border-b-0 hover:bg-muted",
                !item.readAt && "bg-primary/5",
              )}
            >
              <div className={cn("text-sm", !item.readAt && "font-bold")}>{item.title}</div>
              <div className="text-xs text-muted-foreground">{item.body}</div>
              <div className="mt-0.5 text-[11px] text-muted-foreground">{formatDateTime(item.createdAt)}</div>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
