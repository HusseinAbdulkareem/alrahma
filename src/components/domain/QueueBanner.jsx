"use client";

import { CheckCircle2, Clock, Hourglass, Stethoscope } from "lucide-react";
import { useTranslation } from "react-i18next";

// حالة الطابور داخل بطاقة موعد اليوم. queue: دورك كما يحسبه الخادم
export default function QueueBanner({ status, queue: info }) {
  const { t } = useTranslation();

  if (status === "waiting" && info) {
    const ahead =
      info.ahead === 0
        ? t("queue.next")
        : info.ahead === 1
          ? t("queue.aheadOne")
          : t("queue.ahead", { count: info.ahead });
    return (
      <div className="rounded-lg bg-warning/10 p-3 text-warning">
        <p className="flex items-center gap-2 font-bold">
          <Hourglass className="size-4" />
          {t("queue.yourTurn", { n: info.position })}
        </p>
        <p className="text-sm">
          {ahead}
          {info.waitMinutes > 0 ? ` · ${t("queue.waitApprox", { min: info.waitMinutes })}` : ""}
        </p>
      </div>
    );
  }

  const variants = {
    inConsult: { icon: Stethoscope, text: "queue.inConsult", className: "bg-secondary text-secondary-foreground" },
    done: { icon: CheckCircle2, text: "queue.done", className: "bg-success/10 text-success" },
    booked: { icon: Clock, text: "queue.notArrived", className: "bg-primary/10 text-primary" },
  };
  if (!variants[status]) return null;
  const { icon: Icon, text, className } = variants[status];

  return (
    <p className={`flex items-start gap-2 rounded-lg p-3 text-sm ${className}`}>
      <Icon className="mt-0.5 size-4 shrink-0" />
      {t(text)}
    </p>
  );
}
