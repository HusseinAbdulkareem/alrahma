import { Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import AppShell from "@/components/layout/AppShell";
import useHandleRoutes from "@/app/router";
import PageSkeleton from "@/components/ui-states/PageSkeleton";

function Layout() {
  const routes = useHandleRoutes();

  return (
    <AppShell>
      <div className="p-6" dir="rtl">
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
