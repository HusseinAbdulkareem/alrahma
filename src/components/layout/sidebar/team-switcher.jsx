import { useTranslation } from "react-i18next";
import logo from "@/assets/logo.png";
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
          <img
            src={logo}
            alt=""
            className="size-10 shrink-0 rounded-full group-data-[collapsible=icon]:size-8"
          />
          <div className="grid flex-1 text-start text-sm leading-tight">
            <span className="truncate text-[15px] font-bold">{t("appName")}</span>
            <span className="truncate text-xs text-muted-foreground">{t("dashboard")}</span>
          </div>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
