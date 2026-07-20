# نظام إدارة المستخدمين

لوحة تحكم لإدارة المستخدمين مبنية بـ React و Vite.

## التقنيات

- React 19 + Vite
- React Router
- TanStack Query
- Tailwind CSS + shadcn/ui
- Axios

## البدء

```bash
npm install
cp .env.example .env   # وحط قيمة VITE_API_BASE_URL
npm run dev
```

## هيكلية المشروع

```
src/
  app/        # App.jsx و مسارات التطبيق (router)
  components/ # مكونات مشتركة (layout, ui, ui-states)
  features/   # منطق كل feature (auth, users) مع الـ hooks الخاصة فيها
  hooks/      # hooks عامة تستخدم بأكثر من مكان
  lib/        # إعدادات مكتبات (axios..)
  pages/      # صفحات التطبيق
  utils/      # دوال مساعدة عامة
```

## الأوامر

- `npm run dev` — تشغيل بيئة التطوير
- `npm run build` — بناء نسخة الإنتاج
- `npm run lint` — فحص الكود
- `npm run preview` — معاينة نسخة الإنتاج محلياً
