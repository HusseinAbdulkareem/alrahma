"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, CalendarPlus, FileText, UserRound } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

const ITEMS = [
  { path: "/", key: "tabs.appointments", icon: CalendarDays },
  { path: "/booking", key: "tabs.booking", icon: CalendarPlus },
  { path: "/file", key: "tabs.file", icon: FileText },
  { path: "/account", key: "tabs.account", icon: UserRound },
];

export default function BottomNav() {
  const pathname = usePathname();
  const { t } = useTranslation();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-card pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto grid max-w-xl grid-cols-4">
        {ITEMS.map(({ path, key, icon: Icon }) => {
          const active = pathname === path;
          return (
            <li key={path}>
              <Link
                href={path}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 text-xs",
                  active ? "font-bold text-primary" : "text-muted-foreground",
                )}
              >
                <Icon className="size-6" />
                {t(key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
