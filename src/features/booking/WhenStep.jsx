"use client";

import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import ChoiceGroup from "@/components/shared/ChoiceGroup";
import EmptyCard from "@/components/shared/EmptyCard";
import { formatDayMonth, formatTime, weekdayShort } from "@/lib/dates";

export default function WhenStep({ days, date, onDate, slots, time, onTime }) {
  const { t } = useTranslation();
  if (days.length === 0) return <EmptyCard title={t("booking.noDays")} />;

  return (
    <Card className="shadow-sm">
      <CardContent className="space-y-6 p-4">
        <div className="space-y-3">
          <h3 className="font-bold">{t("booking.day")}</h3>
          <ChoiceGroup
            value={date}
            onChange={onDate}
            className="-mx-4 flex-nowrap overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            itemClassName="h-auto min-w-24 shrink-0 flex-col gap-0 py-2"
            options={days.map((d) => ({
              value: d.date,
              label: (
                <>
                  <span className="text-xs opacity-80">{weekdayShort(d.date)}</span>
                  <span className="font-bold">{formatDayMonth(d.date)}</span>
                </>
              ),
            }))}
          />
        </div>
        <div className="space-y-3">
          <h3 className="font-bold">{t("booking.slots")}</h3>
          {!date || slots.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t(date ? "booking.noSlots" : "booking.pickDay")}</p>
          ) : (
            <ChoiceGroup
              value={time}
              onChange={onTime}
              className="grid grid-cols-3 sm:grid-cols-4"
              options={slots.map((s) => ({ value: s, label: formatTime(s) }))}
            />
          )}
        </div>
      </CardContent>
    </Card>
  );
}
