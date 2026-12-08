import * as React from "react";

import { AppSidebar } from "@/components/layout/sidebar/app-sidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { useLocation } from "react-router-dom";
import useHandleRoutes from "@/app/router";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import NotificationBell from "@/components/layout/NotificationBell";
import OfflineBanner from "@/components/layout/OfflineBanner";

export default function AppShell({ children }) {
  const { t, i18n } = useTranslation();
  const dir = i18n.dir();

  const location = useLocation();
  const routes = useHandleRoutes();
  const pathParts = location.pathname.split("/").filter(Boolean);
  let breadcrumbs = [];
  let currentPath = "";
  pathParts.forEach((part) => {
    currentPath += `/${part}`;
    const route = routes.find((r) => r.path === currentPath);
    if (route) {
      breadcrumbs.push({ name: route.name, path: route.path });
    }
  });

  return (
    <SidebarProvider dir={dir}>
      <AppSidebar side={dir === "rtl" ? "right" : "left"} dir={dir} />
      <SidebarInset>
        <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center gap-2 rounded-t-xl border-b bg-background/90 px-4 backdrop-blur">
          <SidebarTrigger className="-ms-1" />
          <Separator
            orientation="vertical"
            className="me-2 data-[orientation=vertical]:h-4"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                {location.pathname === "/" ? (
                  <BreadcrumbPage>{t("nav.home")}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink href="/">{t("nav.home")}</BreadcrumbLink>
                )}
              </BreadcrumbItem>
              {breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={crumb.path}>
                  <BreadcrumbSeparator className="hidden md:block" />
                  <BreadcrumbItem>
                    {idx === breadcrumbs.length - 1 ? (
                      <BreadcrumbPage>{crumb.name}</BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink href={crumb.path}>
                        {crumb.name}
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                </React.Fragment>
              ))}
            </BreadcrumbList>
          </Breadcrumb>

          <div className="ms-auto flex items-center gap-2">
            <NotificationBell />
            <LanguageSwitcher />
          </div>
        </header>
        <OfflineBanner />
        <div className="flex-1 overflow-auto">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
