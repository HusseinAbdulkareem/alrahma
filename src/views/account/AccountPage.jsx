"use client";

import { Bell, LogOut, Phone, Settings, Trash2, UserPlus, UserX, Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import InitialAvatar from "@/components/shared/InitialAvatar";
import PageHeader from "@/components/shared/PageHeader";
import QueryState from "@/components/shared/QueryState";
import AddFamilyDialog from "@/features/account/AddFamilyDialog";
import { CLINIC_PHONE } from "@/lib/clinic";
import { ageOf } from "@/lib/dates";
import { RELATIONS } from "./schema";
import { useAccount } from "./useAccount";

export default function AccountPage() {
  const { t } = useTranslation();
  const a = useAccount();

  return <QueryState queries={a.query}>{() => <Account a={a} />}</QueryState>;
}

function Account({ a }) {
  const { t } = useTranslation();

  return (
    <>
      <PageHeader title={t("account.title")} />

      <Card className="flex items-center gap-4 p-4 shadow-sm">
        <InitialAvatar name={a.holder?.name ?? ""} className="size-14 text-xl" />
        <div>
          <p className="text-lg font-bold">{a.holder?.name}</p>
          <p className="text-sm text-muted-foreground">
            <bdi dir="ltr">{a.holder?.phone}</bdi>
          </p>
        </div>
      </Card>

      <div className="space-y-4">
        <Card className="shadow-sm">
          <CardHeader className="p-4 pb-3">
            <CardTitle className="flex items-center gap-2">
              <Users className="size-4 text-primary" />
              {t("account.family")}
            </CardTitle>
            <CardDescription>{t("account.familyDesc")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 p-4 pt-0">
            {a.family.map((f) => (
              <div key={f.patientId} className="flex items-center gap-3 rounded-lg border p-3">
                <InitialAvatar name={f.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{f.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {t(`relation.${f.relation}`)} · {t(`gender.${f.gender}`)} ·{" "}
                    {t("common.yearsOld", { count: ageOf(f.birthDate) })}
                  </p>
                </div>
                {f.relation !== "self" && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive"
                    aria-label={`${t("account.remove")} ${f.name}`}
                    onClick={() => a.askRemove(f)}
                  >
                    <UserX />
                  </Button>
                )}
              </div>
            ))}
            <Button variant="outline" className="w-full" onClick={a.openAdd}>
              <UserPlus />
              {t("account.addMember")}
            </Button>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="p-4 pb-3">
            <CardTitle className="flex items-center gap-2">
              <Settings className="size-4 text-primary" />
              {t("account.settings")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 p-4 pt-0">
            <div className="flex items-center gap-3">
              <Bell className="size-5 text-primary" />
              <label htmlFor="notify" className="flex-1">
                <span className="block font-medium">{t("account.notifications")}</span>
                <span className="block text-sm text-muted-foreground">{t("account.notificationsDesc")}</span>
              </label>
              <Switch id="notify" checked={a.notifyOn} onCheckedChange={a.setNotifyOn} />
            </div>
            <Separator />
            <a href={`tel:${CLINIC_PHONE}`} className="flex items-center gap-3 rounded-md hover:text-primary">
              <Phone className="size-5 text-primary" />
              <span>
                <span className="block font-medium">{t("account.contact")}</span>
                <span className="block text-sm text-muted-foreground">
                  <bdi dir="ltr">{CLINIC_PHONE}</bdi> · {t("account.location")}
                </span>
              </span>
            </a>
            <Separator />
            <div className="grid gap-2">
              <Button variant="outline" onClick={a.signOut}>
                <LogOut />
                {t("account.logout")}
              </Button>
              <Button variant="ghost" className="text-destructive hover:text-destructive" onClick={a.askDelete}>
                <Trash2 />
                {t("account.deleteAccount")}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <AddFamilyDialog
        relations={RELATIONS}
        form={a.form}
        errors={a.errors}
        pending={a.pending}
        set={a.set}
        onSubmit={a.submit}
        onClose={a.closeAdd}
      />
      <ConfirmDialog
        open={!!a.removing}
        title={t("account.removeTitle", { name: a.removing?.name })}
        description={t("account.removeMsg")}
        confirmLabel={t("account.remove")}
        onConfirm={a.confirmRemove}
        onCancel={a.closeRemove}
      />
      <ConfirmDialog
        open={a.deleting}
        title={t("account.deleteTitle")}
        description={t("account.deleteMsg")}
        confirmLabel={t("account.deleteConfirm")}
        onConfirm={a.deleteAccount}
        onCancel={a.closeDelete}
      />
    </>
  );
}
