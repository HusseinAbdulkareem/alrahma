import { useState } from "react";

// الدمي داتا (تنحذف لما يجهز الباك إند)
const entries = [
  { id: 1, at: "2026-12-02T09:05", user: "المدير", role: "مدير", action: "login", target: "تسجيل دخول إلى النظام" },
  { id: 2, at: "2026-12-02T09:12", user: "زينب حسن", role: "الاستقبال", action: "create", target: "حجز موعد للمريض حسين علي مع د. أحمد الكربلائي" },
  { id: 3, at: "2026-12-02T09:40", user: "زينب حسن", role: "الاستقبال", action: "payment", target: "استلام كشفية 25,000 د.ع من المريضة زينب كاظم" },
  { id: 4, at: "2026-12-02T10:15", user: "المدير", role: "مدير", action: "update", target: "تعديل كشفية د. سارة الحسيني إلى 20,000 د.ع" },
  { id: 5, at: "2026-12-02T10:32", user: "مصطفى كاظم", role: "المختبر", action: "update", target: "إدخال نتيجة تحليل سكر للمريض محمد جاسم" },
  { id: 6, at: "2026-12-02T11:08", user: "حيدر جاسم", role: "المحاسبة", action: "payment", target: "صرف مستحق د. أحمد الكربلائي لشهر تشرين الثاني" },
  { id: 7, at: "2026-12-02T11:30", user: "المدير", role: "مدير", action: "create", target: "إضافة خدمة: تصوير بالموجات فوق الصوتية" },
  { id: 8, at: "2026-12-01T16:20", user: "نور الهدى علي", role: "الصيدلية", action: "update", target: "صرف وصفة رقم 1042 للمريض فاطمة حسن" },
  { id: 9, at: "2026-12-01T14:05", user: "المدير", role: "مدير", action: "delete", target: "حذف حساب الموظف: أحمد كريم" },
  { id: 10, at: "2026-12-01T13:50", user: "المدير", role: "مدير", action: "update", target: "تعديل جدول دوام د. علي الموسوي (الأربعاء)" },
  { id: 11, at: "2026-12-01T09:00", user: "زينب حسن", role: "الاستقبال", action: "login", target: "تسجيل دخول إلى النظام" },
  { id: 12, at: "2026-11-30T15:45", user: "المدير", role: "مدير", action: "update", target: "تغيير مهلة الإلغاء إلى ساعتين" },
];

const ALL = "all";

export function useAudit() {
  const [actionFilter, setActionFilter] = useState(ALL);
  const [userFilter, setUserFilter] = useState(ALL);

  const users = [...new Set(entries.map((e) => e.user))];

  const rows = entries
    .filter((e) => actionFilter === ALL || e.action === actionFilter)
    .filter((e) => userFilter === ALL || e.user === userFilter)
    .sort((a, b) => b.at.localeCompare(a.at));

  return {
    ALL,
    actionFilter,
    setActionFilter,
    userFilter,
    setUserFilter,
    users,
    rows,
  };
}
