import { useTranslation } from "react-i18next";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import FormField from "@/components/shared/FormField";
import {
  EXTERNAL_DOCTOR,
  validateNewRequest,
} from "@/pages/lab/requests/schema";

const emptyForm = { patientId: "", testKey: "", doctorId: EXTERNAL_DOCTOR };

function NewRequestForm({ patients, doctors, tests, onClose, onSubmit }) {
  const { t } = useTranslation("lab");
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { data, errors } = validateNewRequest(form);
    if (data) onSubmit(data);
    else setErrors(errors);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label={t("requests.newForm.patient")} htmlFor="patientId" error={errors.patientId}>
        <Select value={form.patientId} onValueChange={(v) => setField("patientId", v)}>
          <SelectTrigger id="patientId">
            <SelectValue placeholder={t("requests.newForm.pickPatient")} />
          </SelectTrigger>
          <SelectContent>
            {patients.map((p) => (
              <SelectItem key={p.id} value={String(p.id)}>
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <FormField label={t("requests.newForm.test")} htmlFor="testKey" error={errors.testKey}>
        <Select value={form.testKey} onValueChange={(v) => setField("testKey", v)}>
          <SelectTrigger id="testKey">
            <SelectValue placeholder={t("requests.newForm.pickTest")} />
          </SelectTrigger>
          <SelectContent>
            {tests.map((t) => (
              <SelectItem key={t.key} value={t.key}>
                {t.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <FormField label={t("requests.newForm.doctor")} htmlFor="doctorId" error={errors.doctorId}>
        <Select value={form.doctorId} onValueChange={(v) => setField("doctorId", v)}>
          <SelectTrigger id="doctorId">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={EXTERNAL_DOCTOR}>{t("requests.external")}</SelectItem>
            {doctors.map((d) => (
              <SelectItem key={d.id} value={String(d.id)}>
                {d.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <DialogFooter className="gap-2 sm:space-x-0">
        <Button type="submit">{t("requests.newForm.add")}</Button>
        <Button type="button" variant="outline" onClick={onClose}>
          {t("requests.newForm.cancel")}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function NewRequestModal({
  open,
  patients,
  doctors,
  tests,
  onClose,
  onSubmit,
}) {
  const { t } = useTranslation("lab");
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-start sm:text-start">
          <DialogTitle>{t("requests.newForm.title")}</DialogTitle>
          <DialogDescription>
            {t("requests.newForm.description")}
          </DialogDescription>
        </DialogHeader>
        {open && (
          <NewRequestForm
            patients={patients}
            doctors={doctors}
            tests={tests}
            onClose={onClose}
            onSubmit={onSubmit}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
