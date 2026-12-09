"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import InitialAvatar from "@/components/shared/InitialAvatar";
import PageHeader from "@/components/shared/PageHeader";
import QueryState from "@/components/shared/QueryState";
import BookingDone from "@/features/booking/BookingDone";
import OptionCard from "@/features/booking/OptionCard";
import ReviewStep from "@/features/booking/ReviewStep";
import WhenStep from "@/features/booking/WhenStep";
import { shortDoctorName } from "@/lib/clinic";
import { formatIQD } from "@/lib/dates";
import { useApi, useDoctors, useFamily } from "@/lib/query";
import { cn } from "@/lib/utils";
import { STEPS, useBooking } from "./useBooking";

export default function BookingPage({ reschedule }) {
  const family = useFamily();
  const doctors = useDoctors();
  const policies = useApi("policies");
  const appointments = useApi("patient/appointments", undefined, { enabled: !!reschedule });

  const queries = [family, doctors, policies, ...(reschedule ? [appointments] : [])];

  return (
    <QueryState queries={queries}>
      {() => (
        <Wizard
          family={family.data}
          doctors={doctors.data}
          policies={policies.data}
          appointments={appointments.data}
          reschedule={reschedule}
        />
      )}
    </QueryState>
  );
}

function Wizard({ family, doctors, policies, appointments, reschedule }) {
  const { t } = useTranslation();
  // موعد التغيير يُثبَّت أول مرة: من مواعيد الحساب وما زال قابلًا للتعديل
  const [old] = useState(() =>
    appointments?.find((a) => String(a.id) === reschedule && a.canModify && a.status !== "pendingPayment"),
  );
  const b = useBooking({ family, doctors, policies, old });

  if (b.done) {
    return (
      <BookingDone
        title={t(old ? "appointments.rescheduledTitle" : "booking.doneTitle")}
        appointment={b.done}
      />
    );
  }

  const last = b.step === STEPS.length - 1;

  return (
    <>
      <PageHeader
        title={t(old ? "appointments.reschedule" : "booking.title")}
        subtitle={`${t("booking.step", { n: b.step + 1, total: STEPS.length })} · ${t(`booking.steps.${STEPS[b.step]}`)}`}
      />
      <div className="flex gap-1.5" aria-hidden="true">
        {STEPS.map((s, i) => (
          <span key={s} className={cn("h-1.5 flex-1 rounded-full", i <= b.step ? "bg-primary" : "bg-border")} />
        ))}
      </div>

      {b.step === 0 && (
        <div role="radiogroup" className="space-y-3">
          {family.map((f) => (
            <OptionCard key={f.patientId} selected={b.patientId === f.patientId} onSelect={() => b.pickPatient(f.patientId)}>
              <InitialAvatar name={f.name} />
              <span>
                <span className="block font-bold">{f.name}</span>
                <span className="block text-sm text-muted-foreground">{t(`relation.${f.relation}`)}</span>
              </span>
            </OptionCard>
          ))}
        </div>
      )}

      {b.step === 1 && (
        <div role="radiogroup" className="space-y-3">
          {doctors.map((d) => (
            <OptionCard key={d.id} selected={b.doctorId === d.id} onSelect={() => b.pickDoctor(d.id)}>
              <InitialAvatar name={shortDoctorName(d.name)} />
              <span>
                <span className="block font-bold">{d.name}</span>
                <span className="block text-sm text-muted-foreground">{d.specialty}</span>
                <span className="block text-sm font-medium text-primary">
                  {t("booking.fee", { amount: formatIQD(d.consultationFee) })}
                </span>
              </span>
            </OptionCard>
          ))}
        </div>
      )}

      {b.step === 2 && (
        <QueryState queries={b.availability}>
          {() => (
            <WhenStep days={b.days} date={b.date} onDate={b.pickDate} slots={b.slots} time={b.time} onTime={b.setTime} />
          )}
        </QueryState>
      )}

      {b.step === 3 && b.time && (
        <ReviewStep
          patient={b.patient}
          doctor={b.doctor}
          date={b.date}
          time={b.time}
          visitType={b.visitType}
          payMode={b.payMode}
          onPayMode={b.setPayMode}
          mustPayOnline={b.mustPayOnline}
          policies={policies}
          showPayment={!old}
          showModes={b.hasDeposit}
        />
      )}
      {b.step === 3 && !b.time && (
        <p className="rounded-lg bg-warning/10 p-3 text-sm text-warning">{t("booking.slotGone")}</p>
      )}

      <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] -mx-4 flex gap-2 border-t bg-background px-4 py-3">
        {b.step !== b.firstStep && (
          <Button variant="outline" onClick={b.prev}>
            {t("common.back")}
          </Button>
        )}
        {last ? (
          <Button className="flex-1" onClick={b.confirm} disabled={!b.time || b.pending}>
            {t("booking.confirm")}
          </Button>
        ) : (
          <Button className="flex-1" onClick={b.next} disabled={!b.canNext}>
            {t("common.next")}
          </Button>
        )}
      </div>
    </>
  );
}
