import i18n from "@/i18n";
// لا يوجد نموذج في هذه الصفحة، فقط أنواع العمليات للتصفية والعرض
export const actions = [
  { value: "login", get label() { return i18n.t("admin:audit.actions.login"); }, className: "bg-muted text-muted-foreground" },
  { value: "create", get label() { return i18n.t("admin:audit.actions.create"); }, className: "bg-success/15 text-success" },
  { value: "update", get label() { return i18n.t("admin:audit.actions.update"); }, className: "bg-primary/10 text-primary" },
  { value: "delete", get label() { return i18n.t("admin:audit.actions.delete"); }, className: "bg-destructive/10 text-destructive" },
  { value: "payment", get label() { return i18n.t("admin:audit.actions.payment"); }, className: "bg-warning/15 text-warning" },
];

// سبب السماح للمستخدم بفتح الملف
export const accessBasis = {
  get appointment() { return i18n.t("admin:audit.basis.appointment"); },
  get previous() { return i18n.t("admin:audit.basis.previous"); },
  get manager() { return i18n.t("admin:audit.basis.manager"); },
};
