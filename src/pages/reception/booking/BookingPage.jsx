import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import PageHeader from "@/components/shared/PageHeader";
import FormField from "@/components/shared/FormField";
import SlotPicker from "@/components/shared/SlotPicker";
import { formatIQD } from "@/lib/utils";
import { TODAY } from "@/data";
import { visitTypes } from "./schema";
import { useBooking } from "./useBooking";

export default function BookingPage() {
  const { t } = useTranslation("reception");
  const {
    form,
    errors,
    setField,
    submit,
    patients,
    doctors,
    slots,
    hasShift,
    fee,
    duration,
  } = useBooking();

  return (
    <form onSubmit={submit} className="space-y-4">
      <PageHeader
        title={t("booking.title")}
        subtitle={t("booking.subtitle")}
      />

      <section className="space-y-4 rounded-lg border bg-card p-5">
        <FormField label={t("booking.patient")} htmlFor="patientId" error={errors.patientId}>
          <Select
            value={form.patientId}
            onValueChange={(v) => setField("patientId", v)}
          >
            <SelectTrigger id="patientId">
              <SelectValue placeholder={t("booking.pickPatient")} />
            </SelectTrigger>
            <SelectContent>
              {patients.map((p) => (
                <SelectItem key={p.id} value={String(p.id)}>
                  {p.name} — {p.phone}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>

        <div className="grid gap-4 sm:grid-cols-3">
          <FormField label={t("booking.doctor")} htmlFor="doctorId" error={errors.doctorId}>
            <Select
              value={form.doctorId}
              onValueChange={(v) => setField("doctorId", v)}
            >
              <SelectTrigger id="doctorId">
                <SelectValue placeholder={t("booking.pickDoctor")} />
              </SelectTrigger>
              <SelectContent>
                {doctors.map((d) => (
                  <SelectItem key={d.id} value={String(d.id)}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          <FormField label={t("booking.date")} htmlFor="date" error={errors.date}>
            <Input
              id="date"
              type="date"
              dir="ltr"
              className="text-start"
              min={TODAY}
              value={form.date}
              onChange={(e) => setField("date", e.target.value)}
            />
          </FormField>
          <FormField label={t("booking.visitType")} htmlFor="visitType" error={errors.visitType}>
            <Select
              value={form.visitType}
              onValueChange={(v) => setField("visitType", v)}
            >
              <SelectTrigger id="visitType">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {visitTypes.map((v) => (
                  <SelectItem key={v.value} value={v.value}>
                    {v.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
        </div>

        <div className="space-y-2">
          <Label>
            {t("booking.available")}
            {duration > 0 && (
              <span className="ms-2 text-xs font-normal text-muted-foreground">
                {t("booking.duration", { minutes: duration })}
              </span>
            )}
          </Label>
          <SlotPicker
            slots={slots}
            hasShift={hasShift}
            hasDoctor={!!form.doctorId}
            value={form.time}
            onChange={(time) => setField("time", time)}
            error={errors.time}
          />
        </div>
      </section>

      <section className="space-y-4 rounded-lg border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-muted-foreground">
            {t("booking.fee")}{" "}
            <span className="font-semibold text-foreground">
              {fee ? formatIQD(fee) : "—"}
            </span>{" "}
            · {t("booking.payAtAccounts")}
          </div>
          <Button type="submit">{t("booking.confirm")}</Button>
        </div>
      </section>
    </form>
  );
}
