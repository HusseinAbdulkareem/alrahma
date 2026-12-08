import i18n from "@/i18n";

// يحوّل أخطاء Zod إلى { اسم_الحقل: أول رسالة خطأ }
export const toErrors = (issues) => {
  const errors = {};
  for (const issue of issues) {
    const field = issue.path[0];
    if (!errors[field]) errors[field] = issue.message;
  }
  return errors;
};

// رسالة خطأ لـ Zod تُترجم وقت التحقق (لا وقت تحميل الملف)، فتتبع اللغة الحالية
// مثال: z.string().min(3, msg("admin:doctors.v.name"))
export const msg = (key, params) => ({
  error: () => i18n.t(key, typeof params === "function" ? params() : params),
});
