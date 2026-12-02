import { lazy } from "react";
import { Home, Stethoscope } from "lucide-react";

const HomePage = lazy(() => import("@/pages/Home"));
const DoctorsPage = lazy(() => import("@/pages/doctors/DoctorsPage"));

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
  ];
};

export default HandleRoutes;
