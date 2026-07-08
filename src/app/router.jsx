import { lazy } from "react";
import Login from "@/pages/Login";

import UsersIcon from "@/assets/icons/users.svg?react";
import BarChartIcon from "@/assets/icons/bar-chart.svg?react";

const UsersPage = lazy(() => import("@/pages/UsersPage/UsersPage"));

const HandleRoutes = () => {
  return [
    //  صفحة المستخدمين
    {
      path: "/",
      component: UsersPage,
      icon: UsersIcon,
      name: "المستخدمون",
    },

    //   Dropdown
    {
      path: "/reports",
      component: UsersPage,
      icon: BarChartIcon,
      name: "التقارير",
      items: [
        { title: "تقرير يومي", url: "/reports/daily" },
        { title: "تقرير شهري", url: "/reports/monthly" },
        { title: "تقرير سنوي", url: "/reports/yearly" },
      ],
    },

    // مخفي من السايد بار
    { path: "/login", component: Login, icon: UsersIcon, name: "تسجيل الدخول" },
  ];
};

export default HandleRoutes;
