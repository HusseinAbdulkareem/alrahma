import { lazy } from "react";
import { Building2, Home, Stethoscope, Tags } from "lucide-react";

const HomePage = lazy(() => import("@/pages/admin/home/HomePage"));
const DoctorsPage = lazy(() => import("@/pages/admin/doctors/DoctorsPage"));
const BranchesPage = lazy(() => import("@/pages/admin/branches/BranchesPage"));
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
      path: "/branches",
      component: BranchesPage,
      icon: Building2,
      name: "الفروع",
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
