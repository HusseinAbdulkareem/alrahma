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
  Package,
  Pill,
  ScrollText,
  Settings,
  Stethoscope,
  Tags,
  UserCog,
  Users,
  Wallet,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Context } from "@/hooks/Context";

// المدير
const HomePage = lazy(() => import("@/pages/admin/home/HomePage"));
const DoctorsPage = lazy(() => import("@/pages/admin/doctors/DoctorsPage"));
const SchedulesPage = lazy(
  () => import("@/pages/admin/schedules/SchedulesPage"),
);
const ServicesPage = lazy(() => import("@/pages/admin/services/ServicesPage"));
const PharmacyAccountsPage = lazy(
  () => import("@/pages/accountant/pharmacy/PharmacyAccountsPage"),
);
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

// الطبيب
const DoctorQueuePage = lazy(
  () => import("@/pages/doctor/queue/DoctorQueuePage"),
);

const DoctorAccountPage = lazy(
  () => import("@/pages/doctor/account/DoctorAccountPage"),
);
const DoctorPatientsPage = lazy(
  () => import("@/pages/doctor/patients/DoctorPatientsPage"),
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
const MedicinesPage = lazy(() => import("@/pages/pharmacy/medicines/MedicinesPage"));
const PrescriptionsPage = lazy(
  () => import("@/pages/pharmacy/prescriptions/PrescriptionsPage"),
);

const useHandleRoutes = () => {
  const { userType } = useContext(Context);
  const { t } = useTranslation();

  if (userType === "admin") {
    return [
      { path: "/", component: HomePage, icon: Home, name: t("nav.home") },
      {
        path: "/doctors",
        component: DoctorsPage,
        icon: Stethoscope,
        name: t("nav.doctors"),
      },
      {
        path: "/schedules",
        component: SchedulesPage,
        icon: CalendarClock,
        name: t("nav.schedules"),
      },
      {
        path: "/services",
        component: ServicesPage,
        icon: Tags,
        name: t("nav.services"),
      },
      {
        path: "/settlements",
        component: SettlementsPage,
        icon: HandCoins,
        name: t("nav.settlements"),
      },
      {
        path: "/pharmacy-accounts",
        component: PharmacyAccountsPage,
        icon: Pill,
        name: t("nav.pharmacyAccounts"),
      },
      {
        path: "/staff",
        component: StaffPage,
        icon: UserCog,
        name: t("nav.staff"),
      },
      {
        path: "/audit",
        component: AuditPage,
        icon: ScrollText,
        name: t("nav.audit"),
      },
      {
        path: "/settings",
        component: SettingsPage,
        icon: Settings,
        name: t("nav.settings"),
      },
    ];
  }

  if (userType === "reception") {
    return [
      { path: "/", component: QueuePage, icon: ListOrdered, name: t("nav.queue") },
      {
        path: "/booking",
        component: BookingPage,
        icon: CalendarPlus,
        name: t("nav.booking"),
      },
      {
        path: "/appointments",
        component: AppointmentsPage,
        icon: CalendarDays,
        name: t("nav.appointments"),
      },
      {
        path: "/patients",
        component: PatientsPage,
        icon: Users,
        name: t("nav.patients"),
      },
    ];
  }

  if (userType === "doctor") {
    return [
      {
        path: "/",
        component: DoctorQueuePage,
        icon: Stethoscope,
        name: t("nav.doctorQueue"),
      },
      {
        path: "/patients",
        component: DoctorPatientsPage,
        icon: Users,
        name: t("nav.doctorPatients"),
      },
      {
        path: "/account",
        component: DoctorAccountPage,
        icon: HandCoins,
        name: t("nav.doctorAccount"),
      },
    ];
  }

  if (userType === "accountant") {
    return [
      { path: "/", component: PaymentsPage, icon: Wallet, name: t("nav.payments") },
      {
        path: "/settlements",
        component: SettlementsPage,
        icon: HandCoins,
        name: t("nav.settlements"),
      },
      {
        path: "/pharmacy-accounts",
        component: PharmacyAccountsPage,
        icon: Pill,
        name: t("nav.pharmacyAccounts"),
      },
      {
        path: "/reports",
        component: ReportsPage,
        icon: BarChart3,
        name: t("nav.reports"),
      },
    ];
  }

  if (userType === "lab") {
    return [
      {
        path: "/",
        component: LabRequestsPage,
        icon: FlaskConical,
        name: t("nav.labRequests"),
      },
    ];
  }

  if (userType === "pharmacy") {
    return [
      { path: "/", component: PrescriptionsPage, icon: Pill, name: t("nav.prescriptions") },
      { path: "/medicines", component: MedicinesPage, icon: Package, name: t("nav.medicines") },
    ];
  }

  return [];
};

export default useHandleRoutes;
