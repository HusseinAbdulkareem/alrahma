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
import SlotPicker from "@/features/reception/booking/SlotPicker";
import { formatIQD } from "@/lib/utils";
import { TODAY, visitTypes } from "./schema";
import { useBooking } from "./useBooking";

export default function BookingPage() {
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
    payNow,
    payModes,
  } = useBooking();

  return (
    <form onSubmit={submit} className="space-y-4">
      <PageHeader
        title="حجز موعد"
        subtitle="اختر المريض والطبيب ثم الموعد الفاضي"
      />

      <section className="space-y-4 rounded-lg border bg-card p-5">
        <FormField label="المريض" htmlFor="patientId" error={errors.patientId}>
          <Select
            value={form.patientId}
            onValueChange={(v) => setField("patientId", v)}
          >
            <SelectTrigger id="patientId" dir="rtl">
              <SelectValue placeholder="اختر المريض" />
            </SelectTrigger>
            <SelectContent dir="rtl">
              {patients.map((p) => (
                <SelectItem key={p.id} value={String(p.id)}>
                  {p.name} — {p.phone}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>

        <div className="grid gap-4 sm:grid-cols-3">
          <FormField label="الطبيب" htmlFor="doctorId" error={errors.doctorId}>
            <Select
              value={form.doctorId}
              onValueChange={(v) => setField("doctorId", v)}
            >
              <SelectTrigger id="doctorId" dir="rtl">
                <SelectValue placeholder="اختر الطبيب" />
              </SelectTrigger>
              <SelectContent dir="rtl">
                {doctors.map((d) => (
                  <SelectItem key={d.id} value={String(d.id)}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          <FormField label="التاريخ" htmlFor="date" error={errors.date}>
            <Input
              id="date"
              type="date"
              dir="ltr"
              className="text-right"
              min={TODAY}
              value={form.date}
              onChange={(e) => setField("date", e.target.value)}
            />
          </FormField>
          <FormField label="نوع الزيارة" htmlFor="visitType" error={errors.visitType}>
            <Select
              value={form.visitType}
              onValueChange={(v) => setField("visitType", v)}
            >
              <SelectTrigger id="visitType" dir="rtl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent dir="rtl">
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
          <Label>المواعيد الفاضية</Label>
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
        <FormField label="الدفع" htmlFor="payMode" error={errors.payMode}>
          <Select
            value={form.payMode}
            onValueChange={(v) => setField("payMode", v)}
          >
            <SelectTrigger id="payMode" dir="rtl" className="sm:max-w-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent dir="rtl">
              {payModes.map((p) => (
                <SelectItem key={p.value} value={p.value}>
                  {p.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-muted-foreground">
            الكشفية: {fee ? formatIQD(fee) : "—"} · يُستلم الآن:{" "}
            <span className="font-semibold text-foreground">
              {formatIQD(payNow)}
            </span>
          </div>
          <Button type="submit">تأكيد الحجز</Button>
        </div>
      </section>
    </form>
  );
}
