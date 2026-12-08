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
import PatientSearch from "@/components/shared/PatientSearch";
import {
  EXTERNAL_DOCTOR,
  validateNewRequest,
} from "@/pages/lab/requests/schema";

const emptyForm = { patientId: "", testKey: "", doctorId: EXTERNAL_DOCTOR };

function NewRequestForm({ options, pending, onClose, onSubmit }) {
  const { t } = useTranslation("lab");
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [patient, setPatient] = useState(null);

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { data, errors } = validateNewRequest(form);
    if (!data) {
      setErrors(errors);
      return;
    }
    onSubmit({
      patientId: Number(data.patientId),
      serviceId: Number(data.testKey),
      doctorId: data.doctorId === EXTERNAL_DOCTOR ? null : Number(data.doctorId),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label={t("requests.newForm.patient")} htmlFor="patientId" error={errors.patientId}>
        <PatientSearch
          id="patientId"
          endpoint="lab/patients"
          value={patient}
          onChange={(picked) => {
            setPatient(picked);
            setField("patientId", picked ? String(picked.id) : "");
          }}
        />
      </FormField>

      <FormField label={t("requests.newForm.test")} htmlFor="testKey" error={errors.testKey}>
        <Select value={form.testKey} onValueChange={(v) => setField("testKey", v)}>
          <SelectTrigger id="testKey">
            <SelectValue placeholder={t("requests.newForm.pickTest")} />
          </SelectTrigger>
          <SelectContent>
            {(options?.tests ?? []).map((test) => (
              <SelectItem key={test.id} value={String(test.id)}>
                {test.name}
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
            {(options?.doctors ?? []).map((d) => (
              <SelectItem key={d.id} value={String(d.id)}>
                {d.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <DialogFooter className="gap-2 sm:space-x-0">
        <Button type="submit" disabled={pending}>{t("requests.newForm.add")}</Button>
        <Button type="button" variant="outline" onClick={onClose}>
          {t("requests.newForm.cancel")}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function NewRequestModal({
  open,
  options,
  pending,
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
            options={options}
            pending={pending}
            onClose={onClose}
            onSubmit={onSubmit}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
