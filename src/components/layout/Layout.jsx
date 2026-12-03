import { Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import AppShell from "@/components/layout/AppShell";
import useHandleRoutes from "@/app/router";
import { useTranslation } from "react-i18next";
import PageSkeleton from "@/components/ui-states/PageSkeleton";

function Layout() {
  const routes = useHandleRoutes();
  const { i18n } = useTranslation();

  return (
    <AppShell>
      <div className="p-6" dir={i18n.dir()}>
        <Suspense fallback={<PageSkeleton />}>
          <Routes>
            {routes.map((route) => (
              <Route
                key={route.path}
                path={route.path}
                element={<route.component />}
              />
            ))}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </div>
    </AppShell>
  );
}

export default Layout;
