"use client";

import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import BirthDateInput from "@/components/shared/BirthDateInput";
import ChoiceGroup from "@/components/shared/ChoiceGroup";
import Field from "@/components/shared/Field";

export default function AddFamilyDialog({ relations, form, errors, pending, set, onSubmit, onClose }) {
  const { t, i18n } = useTranslation();
  if (!form) return null;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] w-[calc(100%-2rem)] max-w-md rounded-lg overflow-y-auto" dir={i18n.dir()}>
        <DialogHeader className="text-start sm:text-start">
          <DialogTitle>{t("family.title")}</DialogTitle>
          <DialogDescription>{t("family.subtitle")}</DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={onSubmit} noValidate>
          <Field label={t("family.name")} htmlFor="member-name" error={errors.name}>
            <Input
              id="member-name"
              placeholder={t("family.namePlaceholder")}
              value={form.name}
              onChange={(e) => set("name")(e.target.value)}
            />
          </Field>
          <Field label={t("family.relation")} error={errors.relation}>
            <ChoiceGroup
              value={form.relation}
              onChange={set("relation")}
              options={relations.map((r) => ({ value: r, label: t(`relation.${r}`) }))}
            />
          </Field>
          {form.relation === "other" && (
            <Field label={t("family.gender")} error={errors.gender}>
              <ChoiceGroup
                itemClassName="flex-1"
                value={form.gender}
                onChange={set("gender")}
                options={["male", "female"].map((g) => ({ value: g, label: t(`gender.${g}`) }))}
              />
            </Field>
          )}
          <Field label={t("family.birth")} htmlFor="member-birth" error={errors.birthDate}>
            <BirthDateInput id="member-birth" value={form.birth} onChange={set("birth")} />
          </Field>
          <DialogFooter className="flex-col gap-2 sm:space-x-0">
            <Button type="submit" disabled={pending}>{t("family.save")}</Button>
            <Button type="button" variant="outline" onClick={onClose}>
              {t("common.cancel")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
