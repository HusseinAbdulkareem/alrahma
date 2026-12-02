import { lazy } from "react";
import { Home } from "lucide-react";

const HomePage = lazy(() => import("@/pages/Home"));

const HandleRoutes = () => {
  return [
    {
      path: "/",
      component: HomePage,
      icon: Home,
      name: "الرئيسية",
    },
  ];
};

export default HandleRoutes;
