import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import PageHeader from "@/components/shared/PageHeader";
import QueryState from "@/components/shared/QueryState";
import PolicySection from "@/features/admin/settings/PolicySection";
import PolicyField from "@/features/admin/settings/PolicyField";
import PolicyRow from "@/features/admin/settings/PolicyRow";
import { useApi } from "@/lib/query";
import { useSettings } from "./useSettings";

export default function SettingsPage() {
  const query = useApi("policies");

  return (
    <QueryState query={query}>
      <SettingsForm key={JSON.stringify(query.data)} policies={query.data} />
    </QueryState>
  );
}

function SettingsForm({ policies }) {
  const { t } = useTranslation("admin");
  const { form, errors, isDirty, pending, setField, save, reset } = useSettings(policies);
  const field = { form, errors, onChange: setField };

  return (
    <form onSubmit={save} className="mx-auto max-w-3xl space-y-4">
      <PageHeader
        title={t("settings.title")}
        subtitle={t("settings.subtitle")}
        action={
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" disabled={!isDirty} onClick={reset}>
              {t("settings.undo")}
            </Button>
            <Button type="submit" disabled={!isDirty || pending}>
              {t("settings.save")}
            </Button>
          </div>
        }
      />

      <PolicySection title={t("settings.groups.appointments")}>
        <PolicyField
          {...field}
          name="bookingAheadDays"
          label={t("settings.booking.label")}
          unit={t("settings.units.day")}
          hint={t("settings.booking.hint")}
        />
        <PolicyField
          {...field}
          name="cancelWindowHours"
          label={t("settings.cancel.label")}
          unit={t("settings.units.hour")}
          hint={t("settings.cancel.hint")}
        />
        <PolicyField
          {...field}
          name="reminderHours"
          label={t("settings.reminder.label")}
          unit={t("settings.units.hour")}
          hint={t("settings.reminder.hint")}
        />
        <PolicyField
          {...field}
          name="noShowLimit"
          label={t("settings.noShow.limitLabel")}
          unit={t("settings.units.times")}
          hint={t("settings.noShow.limitHint")}
        />
        <PolicyField
          {...field}
          name="noShowBlockDays"
          label={t("settings.noShow.blockLabel")}
          unit={t("settings.units.day")}
          hint={t("settings.noShow.blockHint")}
        />
      </PolicySection>

      <PolicySection title={t("settings.groups.money")}>
        <PolicyField
          {...field}
          name="depositAmount"
          label={t("settings.deposit.label")}
          unit={t("settings.units.iqd")}
          hint={t("settings.deposit.hint")}
        />
        <PolicyField
          {...field}
          name="usdRate"
          label={t("settings.usd.label")}
          unit={t("settings.units.iqd")}
          hint={t("settings.usd.hint")}
        />
        <PolicyRow
          label={t("settings.settlement.label")}
          hint={t("settings.settlement.hint")}
          htmlFor="settlementPeriod"
          error={errors.settlementPeriod}
        >
          <Select value={form.settlementPeriod} onValueChange={(v) => setField("settlementPeriod", v)}>
            <SelectTrigger id="settlementPeriod">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {["weekly", "biweekly", "monthly"].map((value) => (
                <SelectItem key={value} value={value}>
                  {t(`settings.settlement.options.${value}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </PolicyRow>
      </PolicySection>

      <PolicySection title={t("settings.groups.prescriptions")}>
        <PolicyField
          {...field}
          name="prescriptionValidityDays"
          label={t("settings.prescriptions.label")}
          unit={t("settings.units.day")}
          hint={t("settings.prescriptions.hint")}
        />
      </PolicySection>
    </form>
  );
}
