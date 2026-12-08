"use client";

import Image from "next/image";
import Link from "next/link";
import { Bell } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";

export default function SiteHeader({ unread }) {
  const { t } = useTranslation();

  return (
    <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-xl items-center gap-2 px-4">
        <Link href="/" className="flex min-w-0 flex-1 items-center gap-2">
          <Image src="/logo.png" alt="" width={40} height={40} className="size-10 shrink-0 rounded-full" />
          <span className="truncate font-bold">{t("appName")}</span>
        </Link>
        <Button asChild variant="ghost" size="icon" className="relative">
          <Link href="/notifications" aria-label={t("notifications.title")}>
            <Bell className="!size-5" />
            {unread > 0 ? <span className="absolute end-2.5 top-2.5 size-2 rounded-full bg-highlight" /> : null}
          </Link>
        </Button>
        <LanguageSwitcher />
      </div>
    </header>
  );
}
