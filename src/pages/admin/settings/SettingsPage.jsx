import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import PolicySection from "@/features/admin/settings/PolicySection";
import PolicyField from "@/features/admin/settings/PolicyField";
import { useSettings } from "./useSettings";

export default function SettingsPage() {
  const { form, errors, isDirty, setField, save, reset } = useSettings();
  const field = { form, errors, onChange: setField };

  return (
    <form onSubmit={save} className="space-y-4">
      <PageHeader
        title="السياسات والإعدادات"
        subtitle="قواعد الحجز والإلغاء والغياب والدفع والوصفات"
        action={
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" disabled={!isDirty} onClick={reset}>
              تراجع
            </Button>
            <Button type="submit" disabled={!isDirty}>
              حفظ التغييرات
            </Button>
          </div>
        }
      />

      <PolicySection
        title="الحجز"
        description="كم يوم مقدماً يقدر المريض يحجز."
      >
        <PolicyField
          {...field}
          name="bookingAheadDays"
          label="أقصى مدة للحجز المسبق"
          unit="يوم"
          hint="المريض ما يقدر يحجز لأبعد من هذي المدة."
        />
      </PolicySection>

      <PolicySection
        title="الإلغاء"
        description="متى يقدر المريض يلغي موعده."
      >
        <PolicyField
          {...field}
          name="cancelWindowHours"
          label="آخر وقت للإلغاء قبل الموعد"
          unit="ساعة"
          hint="بعد هذي المهلة ما يصير الإلغاء ويحسب غياب."
        />
      </PolicySection>

      <PolicySection
        title="الغياب"
        description="تقييد الحجز للمريض المتكرر الغياب."
      >
        <PolicyField
          {...field}
          name="noShowLimit"
          label="عدد الغيابات قبل التقييد"
          unit="مرة"
          hint="عند الوصول لهذا العدد يتقيد حجز المريض."
        />
        <PolicyField
          {...field}
          name="noShowBlockDays"
          label="مدة التقييد"
          unit="يوم"
          hint="المدة اللي ما يقدر المريض يحجز خلالها."
        />
      </PolicySection>

      <PolicySection
        title="الدفع المقدّم"
        description="مبلغ يدفعه المريض عند الحجز بالموقع، والباقي يدفعه بالمجمع."
      >
        <PolicyField
          {...field}
          name="depositAmount"
          label="مبلغ المقدّم"
          unit="د.ع"
          hint="اكتب 0 إذا ما تريد مقدّم. يرجع للمريض إذا ألغى بالوقت المسموح."
        />
      </PolicySection>

      <PolicySection
        title="الوصفات"
        description="مدة صلاحية الوصفة الطبية للصرف."
      >
        <PolicyField
          {...field}
          name="prescriptionValidityDays"
          label="صلاحية الوصفة"
          unit="يوم"
          hint="بعد هذي المدة الصيدلية ما تقدر تصرف الوصفة."
        />
      </PolicySection>
    </form>
  );
}
