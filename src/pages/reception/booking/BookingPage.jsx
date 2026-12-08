import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import PageHeader from "@/components/shared/PageHeader";
import DatePicker from "@/components/shared/DatePicker";
import FormField from "@/components/shared/FormField";
import SlotPicker from "@/components/shared/SlotPicker";
import PatientSearch from "@/components/shared/PatientSearch";
import { formatIQD, today } from "@/lib/utils";
import { visitTypes } from "./schema";
import { useBooking } from "./useBooking";

export default function BookingPage() {
  const { t } = useTranslation("reception");
  const {
    form,
    errors,
    setField,
    submit,
    undoAbsence,
    pending,
    doctors,
    day,
  } = useBooking();

  return (
    <form onSubmit={submit} className="space-y-4">
      <PageHeader
        title={t("booking.title")}
        subtitle={t("booking.subtitle")}
      />

      <Card className="space-y-4 p-5">
        <FormField label={t("booking.patient")} htmlFor="patientId" error={errors.patientId}>
          <PatientSearch
            id="patientId"
            value={form.patient}
            onChange={(patient) => setField("patient", patient)}
          />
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
            <DatePicker
              id="date"
              min={today()}
              value={form.date}
              onChange={(value) => setField("date", value)}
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
            {day && (
              <span className="ms-2 text-xs font-normal text-muted-foreground">
                {t("booking.duration", { minutes: day.duration })}
              </span>
            )}
          </Label>
          <SlotPicker
            day={day}
            hasDoctor={!!form.doctorId}
            onUndoAbsence={undoAbsence}
            value={form.time}
            onChange={(time) => setField("time", time)}
            error={errors.time}
          />
        </div>
      </Card>

      <Card className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-muted-foreground">
            {t("booking.fee")}{" "}
            <span className="font-semibold text-foreground">
              {form.doctorId && day ? formatIQD(day.fee) : "—"}
            </span>{" "}
            · {t("booking.payAtAccounts")}
          </div>
          <Button type="submit" disabled={pending}>{t("booking.confirm")}</Button>
        </div>
      </Card>
    </form>
  );
}
