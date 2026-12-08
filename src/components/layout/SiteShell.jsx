"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/layout/BottomNav";
import OfflineBanner from "@/components/layout/OfflineBanner";
import SiteHeader from "@/components/layout/SiteHeader";
import PageLoader from "@/components/ui-states/PageLoader";
import { useLiveNotifications } from "@/hooks/useLiveNotifications";
import { useStore } from "@/lib/store";

export default function SiteShell({ children }) {
  const router = useRouter();
  const { token } = useStore();

  // بدون تسجيل دخول نرجع لصفحة الدخول
  useEffect(() => {
    if (!token) router.replace("/login");
  }, [token, router]);

  if (!token) return <PageLoader fullScreen />;

  return <Shell>{children}</Shell>;
}

function Shell({ children }) {
  const { unread } = useLiveNotifications();

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader unread={unread} />
      <OfflineBanner />
      <main className="mx-auto w-full max-w-xl flex-1 space-y-4 px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-4">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
