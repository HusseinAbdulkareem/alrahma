import { lazy } from "react";
import { CalendarClock, Home, Stethoscope, Tags } from "lucide-react";

const HomePage = lazy(() => import("@/pages/admin/home/HomePage"));
const DoctorsPage = lazy(() => import("@/pages/admin/doctors/DoctorsPage"));
const SchedulesPage = lazy(
  () => import("@/pages/admin/schedules/SchedulesPage"),
);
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
  ];
};

export default HandleRoutes;
