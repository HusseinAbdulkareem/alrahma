import { lazy, useContext } from "react";
import {
  BarChart3,
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  FlaskConical,
  HandCoins,
  Home,
  ListOrdered,
  Pill,
  ScrollText,
  Settings,
  Stethoscope,
  Tags,
  UserCog,
  Users,
  Wallet,
} from "lucide-react";
import { Context } from "@/hooks/Context";

// المدير
const HomePage = lazy(() => import("@/pages/admin/home/HomePage"));
const DoctorsPage = lazy(() => import("@/pages/admin/doctors/DoctorsPage"));
const SchedulesPage = lazy(
  () => import("@/pages/admin/schedules/SchedulesPage"),
);
const ServicesPage = lazy(() => import("@/pages/admin/services/ServicesPage"));
const SettlementsPage = lazy(
  () => import("@/pages/admin/settlements/SettlementsPage"),
);
const StaffPage = lazy(() => import("@/pages/admin/staff/StaffPage"));
const AuditPage = lazy(() => import("@/pages/admin/audit/AuditPage"));
const SettingsPage = lazy(() => import("@/pages/admin/settings/SettingsPage"));

// الاستقبال
const QueuePage = lazy(() => import("@/pages/reception/queue/QueuePage"));
const BookingPage = lazy(() => import("@/pages/reception/booking/BookingPage"));
const AppointmentsPage = lazy(
  () => import("@/pages/reception/appointments/AppointmentsPage"),
);
const PatientsPage = lazy(
  () => import("@/pages/reception/patients/PatientsPage"),
);

// المحاسب
const PaymentsPage = lazy(
  () => import("@/pages/accountant/payments/PaymentsPage"),
);
const ReportsPage = lazy(
  () => import("@/pages/accountant/reports/ReportsPage"),
);

// المختبر
const LabRequestsPage = lazy(
  () => import("@/pages/lab/requests/LabRequestsPage"),
);

// الصيدلية
const PrescriptionsPage = lazy(
  () => import("@/pages/pharmacy/prescriptions/PrescriptionsPage"),
);

const useHandleRoutes = () => {
  const { userType } = useContext(Context);

  if (userType === "admin") {
    return [
      { path: "/", component: HomePage, icon: Home, name: "الرئيسية" },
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
  }

  if (userType === "reception") {
    return [
      { path: "/", component: QueuePage, icon: ListOrdered, name: "الطابور" },
      {
        path: "/booking",
        component: BookingPage,
        icon: CalendarPlus,
        name: "حجز موعد",
      },
      {
        path: "/appointments",
        component: AppointmentsPage,
        icon: CalendarDays,
        name: "المواعيد",
      },
      {
        path: "/patients",
        component: PatientsPage,
        icon: Users,
        name: "المرضى",
      },
    ];
  }

  if (userType === "accountant") {
    return [
      { path: "/", component: PaymentsPage, icon: Wallet, name: "المدفوعات" },
      {
        path: "/settlements",
        component: SettlementsPage,
        icon: HandCoins,
        name: "مستحقات الأطباء",
      },
      {
        path: "/reports",
        component: ReportsPage,
        icon: BarChart3,
        name: "التقارير",
      },
    ];
  }

  if (userType === "lab") {
    return [
      {
        path: "/",
        component: LabRequestsPage,
        icon: FlaskConical,
        name: "طلبات التحاليل",
      },
    ];
  }

  if (userType === "pharmacy") {
    return [
      { path: "/", component: PrescriptionsPage, icon: Pill, name: "الوصفات" },
    ];
  }

  return [];
};

export default useHandleRoutes;
