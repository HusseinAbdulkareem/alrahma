import * as React from "react";


import { AppSidebar } from "@/components/layout/sidebar/app-sidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/layout/theme-provider.jsx";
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

export default function AppShell({ children }) {
  const { theme, setTheme } = useTheme();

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
    <SidebarProvider dir="ltr">
      <SidebarInset>
        <header dir="rtl" className="sticky top-0 z-50 flex h-16 shrink-0 items-center gap-2 border-b px-4 bg-background">
          {/* Theme toggle  */}
          <div className="flex items-center gap-1 rounded-lg bg-muted p-1">
            <button
              className={`rounded-md p-2 transition-colors ${
                theme === "light"
                  ? "bg-background shadow-sm"
                  : "hover:bg-background"
              }`}
              onClick={() => setTheme("light")}
            >
              <Sun className="h-4 w-4" />
            </button>
            <button
              className={`rounded-md p-2 transition-colors ${
                theme === "dark"
                  ? "bg-background shadow-sm"
                  : "hover:bg-background"
              }`}
              onClick={() => setTheme("dark")}
            >
              <Moon className="h-4 w-4" />
            </button>
          </div>
          <SidebarTrigger className="-me-1" />
          <Separator
            orientation="vertical"
            className="me-2 data-[orientation=vertical]:h-4"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                {location.pathname === "/" ? (
                  <BreadcrumbPage>الرئيسية</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink href="/">الرئيسية</BreadcrumbLink>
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
        </header>
        <div className="flex-1 overflow-auto">{children}</div>
      </SidebarInset>
      <AppSidebar side="right" dir="rtl" />
    </SidebarProvider>
  );
}
