import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import QueryState from "@/components/shared/QueryState";
import PolicySection from "@/features/admin/settings/PolicySection";
import PolicyField from "@/features/admin/settings/PolicyField";
import { useApi } from "@/lib/query";
import { useSettings } from "./useSettings";

export default function SettingsPage() {
  const query = useApi("policies");

  return (
    <QueryState query={query}>
      {/* المفتاح يعيد تعبئة النموذج بعد الحفظ */}
      <SettingsForm key={JSON.stringify(query.data)} policies={query.data} />
    </QueryState>
  );
}

function SettingsForm({ policies }) {
  const { t } = useTranslation("admin");
  const { form, errors, isDirty, pending, setField, save, reset } = useSettings(policies);
  const field = { form, errors, onChange: setField };

  return (
    <form onSubmit={save} className="space-y-4">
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

      <PolicySection
        title={t("settings.booking.title")}
        description={t("settings.booking.description")}
      >
        <PolicyField
          {...field}
          name="bookingAheadDays"
          label={t("settings.booking.label")}
          unit={t("settings.units.day")}
          hint={t("settings.booking.hint")}
        />
      </PolicySection>

      <PolicySection
        title={t("settings.cancel.title")}
        description={t("settings.cancel.description")}
      >
        <PolicyField
          {...field}
          name="cancelWindowHours"
          label={t("settings.cancel.label")}
          unit={t("settings.units.hour")}
          hint={t("settings.cancel.hint")}
        />
      </PolicySection>

      <PolicySection
        title={t("settings.noShow.title")}
        description={t("settings.noShow.description")}
      >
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

      <PolicySection
        title={t("settings.deposit.title")}
        description={t("settings.deposit.description")}
      >
        <PolicyField
          {...field}
          name="depositAmount"
          label={t("settings.deposit.label")}
          unit={t("settings.units.iqd")}
          hint={t("settings.deposit.hint")}
        />
      </PolicySection>

      <PolicySection
        title={t("settings.prescriptions.title")}
        description={t("settings.prescriptions.description")}
      >
        <PolicyField
          {...field}
          name="prescriptionValidityDays"
          label={t("settings.prescriptions.label")}
          unit={t("settings.units.day")}
          hint={t("settings.prescriptions.hint")}
        />
      </PolicySection>

      <PolicySection
        title={t("settings.usd.title")}
        description={t("settings.usd.description")}
      >
        <PolicyField
          {...field}
          name="usdRate"
          label={t("settings.usd.label")}
          unit={t("settings.units.iqd")}
          hint={t("settings.usd.hint")}
        />
      </PolicySection>
    </form>
  );
}
