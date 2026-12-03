import { Stethoscope } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

export function TeamSwitcher() {
  const { t } = useTranslation();
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton size="lg" className="h-14 cursor-default hover:bg-transparent active:bg-transparent">
          <div className="flex aspect-square size-9 shrink-0 items-center justify-center rounded-xl bg-sidebar-primary shadow-sm text-sidebar-primary-foreground">
            <Stethoscope className="size-5" />
          </div>
          <div className="grid flex-1 text-start text-sm leading-tight">
            <span className="truncate text-[15px] font-bold">{t("appName")}</span>
            <span className="truncate text-xs text-muted-foreground">{t("dashboard")}</span>
          </div>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
