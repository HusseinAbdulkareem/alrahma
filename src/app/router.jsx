import { lazy } from "react";
import { CalendarClock, ScrollText, HandCoins, Home, Stethoscope, Settings, Tags, UserCog } from "lucide-react";

const HomePage = lazy(() => import("@/pages/admin/home/HomePage"));
const DoctorsPage = lazy(() => import("@/pages/admin/doctors/DoctorsPage"));
const SchedulesPage = lazy(
  () => import("@/pages/admin/schedules/SchedulesPage"),
);
const StaffPage = lazy(() => import("@/pages/admin/staff/StaffPage"));
const SettingsPage = lazy(() => import("@/pages/admin/settings/SettingsPage"));
const SettlementsPage = lazy(
  () => import("@/pages/admin/settlements/SettlementsPage"),
);
const AuditPage = lazy(() => import("@/pages/admin/audit/AuditPage"));
const ServicesPage = lazy(() => import("@/pages/admin/services/ServicesPage"));

const HandleRoutes = () => {
  return [
    {
      path: "/",
      component: HomePage,
      icon: Home,
      name: "الرئيسية",
    },
    {
      path: "/doctors",
      component: DoctorsPage,
      icon: Stethoscope,
      name: "الأطباء",
    },
    {
      path: "/schedules",
      component: SchedulesPage,
      icon: CalendarClock,
      name: "جداول الدوام",
    },
    {
      path: "/services",
      component: ServicesPage,
      icon: Tags,
      name: "الخدمات والأسعار",
    },
    {
      path: "/settlements",
      component: SettlementsPage,
      icon: HandCoins,
      name: "مستحقات الأطباء",
    },
    {
      path: "/staff",
      component: StaffPage,
      icon: UserCog,
      name: "الموظفون والصلاحيات",
    },
    {
      path: "/audit",
      component: AuditPage,
      icon: ScrollText,
      name: "سجل العمليات",
    },
    {
      path: "/settings",
      component: SettingsPage,
      icon: Settings,
      name: "السياسات والإعدادات",
    },
  ];
};

export default HandleRoutes;
