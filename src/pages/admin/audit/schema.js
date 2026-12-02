// لا يوجد فورم بهذي الصفحة، فقط أنواع العمليات للفلترة والعرض
export const actions = [
  { value: "login", label: "تسجيل دخول", className: "bg-muted text-muted-foreground" },
  { value: "create", label: "إضافة", className: "bg-success/15 text-success" },
  { value: "update", label: "تعديل", className: "bg-primary/10 text-primary" },
  { value: "delete", label: "حذف", className: "bg-destructive/10 text-destructive" },
  { value: "payment", label: "دفعة / صرف", className: "bg-warning/15 text-warning" },
];

// سبب السماح للمستخدم بفتح الملف
export const accessBasis = {
  appointment: "موعد اليوم",
  previous: "كشف سابق",
  manager: "صلاحية المدير",
};
