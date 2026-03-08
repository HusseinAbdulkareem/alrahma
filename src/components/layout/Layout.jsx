import { Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import SideBar from "@/components/layout/SideBar";
import HandleRoutes from "@/app/router";
import PageSkeleton from "@/components/ui-states/PageSkeleton";

function Layout() {
  const routes = HandleRoutes();

  return (
    <SideBar>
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
    </SideBar>
  );
}

export default Layout;
