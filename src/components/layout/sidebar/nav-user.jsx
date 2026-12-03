import { useContext } from "react";
import { ChevronsUpDown, LogOut, User } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useTranslation } from "react-i18next";
import { Context } from "@/hooks/Context";
import { USER_TYPES } from "@/app/userTypes";

export function NavUser() {
  const { isMobile } = useSidebar();
  const { t, i18n } = useTranslation();
  const { setUserToken, removeToken, userType, setUserType } =
    useContext(Context);

  const handleLogout = () => {
    removeToken();
    setUserToken(null);
  };

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <Avatar className="h-8 w-8 rounded-lg">
                <AvatarFallback className="rounded-lg bg-sidebar-accent text-sidebar-accent-foreground">
                  <User className="size-4" />
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-start text-sm leading-tight">
                <span className="truncate font-semibold">{t("user.name")}</span>
                <span className="truncate text-xs opacity-70">{t(`roles.${userType}`)}</span>
              </div>
              <ChevronsUpDown className="ms-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
            side={isMobile ? "bottom" : i18n.dir() === "rtl" ? "left" : "right"}
            align="end"
            sideOffset={4}
          >
            {/* تجريبي: تبديل الدور لحد ما يجهز تسجيل الدخول الحقيقي */}
            <DropdownMenuLabel className="text-xs text-muted-foreground">
              {t("user.viewAs")}
            </DropdownMenuLabel>
            {Object.keys(USER_TYPES).map((type) => (
              <DropdownMenuItem
                key={type}
                disabled={type === userType}
                onClick={() => setUserType(type)}
              >
                {t(`roles.${type}`)}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout}>
              <LogOut />
              {t("user.logout")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
