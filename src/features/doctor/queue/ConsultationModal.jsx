import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { FlaskConical, History, Pill, Stethoscope, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import FormField from "@/components/shared/FormField";
import Section from "@/components/shared/Section";
import DrugRows from "@/features/doctor/shared/DrugRows";
import { formatDate } from "@/lib/utils";
import { emptyConsultation, validateConsultation } from "@/pages/doctor/queue/schema";

function ConsultationForm({ history, tests, draft, onDraft, pending, onClose, onSubmit }) {
  const { t } = useTranslation("doctor");
  const [form, setForm] = useState(() => draft ?? emptyConsultation());
  const [errors, setErrors] = useState({});
  const testById = Object.fromEntries(tests.map((test) => [String(test.id), test]));

  useEffect(() => {
    onDraft(form);
  }, [form, onDraft]);

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };
  const setItems = (items) => {
    setForm((prev) => ({ ...prev, items }));
    setErrors({});
  };

  const addTest = (key) =>
    setForm((prev) =>
      prev.testKeys.includes(key)
        ? prev
        : { ...prev, testKeys: [...prev.testKeys, key] },
    );
  const removeTest = (key) =>
    setForm((prev) => ({
      ...prev,
      testKeys: prev.testKeys.filter((k) => k !== key),
    }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const { data, errors } = validateConsultation(form);
    if (data) onSubmit(data);
    else setErrors(errors);
  };

  // الأحجام عبر style مباشرة: الجسم قابل للتمرير والأزرار ثابتة في الأسفل
  return (
    <form
      onSubmit={handleSubmit}
      style={{ display: "flex", flexDirection: "column", minHeight: 0, flex: 1 }}
    >
      <ScrollArea className="[&>[data-radix-scroll-area-viewport]]:max-h-[calc(90vh-11rem)]">
        <div className="space-y-4 px-6 py-4">
        <Section icon={History} title={t("consult.history")}>
          {!history ? (
            <p className="text-sm text-muted-foreground">{t("common:loading")}</p>
          ) : history.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("consult.noHistory")}</p>
          ) : (
            <ul className="divide-y rounded-md border text-sm">
              {history.map((visit) => (
                <li key={visit.id} className="px-3 py-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="whitespace-nowrap text-xs text-muted-foreground">
                      {formatDate(visit.date)}
                    </span>
                    <span className="font-semibold">{visit.diagnosis}</span>
                    <span className="text-xs text-muted-foreground">· {visit.doctor}</span>
                  </div>
                  {visit.notes && (
                    <div className="text-xs text-muted-foreground">{visit.notes}</div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section icon={Stethoscope} title={t("consult.exam")}>
          <FormField
            label={t("consult.complaint")}
            htmlFor="complaint"
            error={errors.complaint}
          >
            <Input
              id="complaint"
              value={form.complaint}
              onChange={(e) => setField("complaint", e.target.value)}
            />
          </FormField>
          <FormField
            label={t("consult.diagnosis")}
            htmlFor="diagnosis"
            error={errors.diagnosis}
          >
            <Textarea
              id="diagnosis"
              maxLength={255}
              value={form.diagnosis}
              onChange={(e) => setField("diagnosis", e.target.value)}
            />
          </FormField>
          <FormField label={t("consult.notes")} htmlFor="notes" error={errors.notes}>
            <Input
              id="notes"
              value={form.notes}
              onChange={(e) => setField("notes", e.target.value)}
            />
          </FormField>
        </Section>

        <Section icon={Pill} title={t("consult.prescription")}>
          <DrugRows items={form.items} errors={errors} onChange={setItems} />
        </Section>

        <Section icon={FlaskConical} title={t("consult.tests")}>
          <Select value="" onValueChange={addTest}>
            <SelectTrigger aria-label={t("consult.addTest")}>
              <SelectValue placeholder={t("consult.addTest")} />
            </SelectTrigger>
            <SelectContent>
              {tests.map((test) => (
                <SelectItem key={test.id} value={String(test.id)}>
                  {test.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {form.testKeys.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {form.testKeys.map((key) => (
                <li key={key}>
                  <Badge variant="secondary" className="gap-1 py-1 ps-3 pe-1 text-sm">
                    {testById[key]?.name}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-5 w-5 rounded-full"
                      aria-label={t("consult.removeTest")}
                      onClick={() => removeTest(key)}
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Section>
        </div>
      </ScrollArea>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t bg-background px-6 py-3">
        <Button type="button" variant="outline" onClick={onClose}>
          {t("consult.later")}
        </Button>
        <Button type="submit" disabled={pending}>{t("consult.finish")}</Button>
      </div>
    </form>
  );
}

export default function ConsultationModal({
  target,
  history,
  tests,
  draft,
  onDraft,
  pending,
  onClose,
  onSubmit,
}) {
  const { t } = useTranslation("doctor");
  return (
    <Dialog open={!!target} onOpenChange={(isOpen) => !isOpen && onClose()}>
      {/* حجم النافذة عبر style مباشرة: عمود (رأس / جسم قابل للتمرير / أزرار) بارتفاع أقصى 90% من الشاشة */}
      <DialogContent
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 0,
          padding: 0,
          maxHeight: "90vh",
          maxWidth: "52rem",
          overflow: "hidden",
        }}
      >
        <DialogHeader className="border-b px-6 py-4 text-start sm:text-start">
          <DialogTitle>{t("consult.title", { patient: target?.patient ?? "" })}</DialogTitle>
          <DialogDescription>
            {target
              ? `${t(`gender.${target.gender}`)} · ${t("queue.table.age", { age: target.age })}. `
              : ""}
            {t("consult.description")}
          </DialogDescription>
        </DialogHeader>
        {target && (
          <ConsultationForm
            key={target.appointmentId}
            history={history}
            tests={tests}
            draft={draft}
            onDraft={onDraft}
            pending={pending}
            onClose={onClose}
            onSubmit={onSubmit}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
