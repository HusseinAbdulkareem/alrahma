# واجهة برمجة مجمع الرحمة (مرجع الربط)

## التشغيل المحلي

| الخدمة | الأمر | المنفذ |
|---|---|---|
| الـ API | `composer serve` (حد رفع الملفات 12MB) | 8000 |
| الإشعارات (WebSocket) | `php artisan reverb:start --port=8080` | 8080 |
| المهام اليومية (اختياري) | `php artisan schedule:work` | — |

دون `schedule:work` يغلق النظام الأيام السابقة ويفك الحجوزات غير المدفوعة عند أول استعمال له. أما النسخة الاحتياطية فتحتاج إليه، أو تُشغَّل يدوياً: `php artisan clinic:backup` (تُحفظ في `storage/app/private/backups`، آخر 14 نسخة).

إنشاء أول مدير أو استرجاع كلمة مرور المدير: `php artisan clinic:admin 07xxxxxxxxx "الاسم"`.

## القواعد العامة

- كل رد: `{ success, data, message }`، والخطأ: `{ success: false, message, errors? }`.
- المفاتيح camelCase، والتواريخ `Y-m-d` والأوقات `H:i` أو `Y-m-dTH:i`.
- اللغة من `Accept-Language: ar|en`.
- الدخول بالرمز: `Authorization: Bearer <token>`. يدخل الموظف عبر `POST /api/auth/login` (رقم الهاتف وكلمة المرور)، والمراجع برمز التحقق (`patient/auth/code` ← `verify` ← `register` إذا كان جديداً).
- الأصول المسموحة (CORS) من `CLINIC_WEB_ORIGINS` في `.env`: لوحة التحكم 5173 والموقع 3000.
- 5 محاولات دخول خاطئة على الرقم نفسه = قفل 15 دقيقة (429).

## الإشعارات الحية

1. `GET /api/notifications` يعيد `channel` (مثلاً `account.1` أو `user.2`) والإشعارات، ومعها `socket` (المفتاح العام وعنوان خادم Reverb) أو `null` إذا كان البث متوقفاً.
2. تتصل الواجهة بـ Reverb (بروتوكول Pusher، مثلاً `laravel-echo` + `pusher-js`)، وتشترك في `private-<channel>` عبر `POST /api/broadcasting/auth` بالرمز نفسه.
3. كل حدث يحوي `type` و`title` و`body` (بالعربية) و`titleEn` و`bodyEn` و`data`.

## الدفع الإلكتروني (تجريبي)

`POST /api/patient/appointments` مع `payMode: "online"` يعيد `status: "pendingPayment"` و`paymentUrl` و`expiresAt`. يفتح الموقع `paymentUrl`، وبعد الدفع يعود المراجع إلى `CLINIC_PORTAL_URL`. الوقت محجوز 15 دقيقة.

## المسارات حسب الدور

**عام:** `GET policies`، `GET doctors`، `GET auth/me`، `POST auth/logout`، `POST auth/password` (للموظفين)، `GET notifications`، `POST notifications/{id}/read`، `POST notifications/read-all`.

**المراجع** (`/api/patient`): `family` (GET/POST/DELETE)، `doctors/{id}/availability`، `appointments` (GET/POST، وPATCH وDELETE على `{id}`)، `file/{patientId}`، `file/{patientId}/labs/{labId}`، `DELETE account`.

**الاستقبال** (`/api/reception`): `queue`، `queue/walk-in`، `queue/{id}/check-in`، `queue/{id}/no-show`، `queue/{id}/undo`، `doctors/{id}/slots`، `appointments` (GET/POST/PATCH/DELETE)، `absences` (POST/DELETE)، `patients` (GET/POST/PUT)، `DELETE patients/{id}/account` (فك الحساب إذا انتقل الرقم إلى شخص آخر).

**الطبيب** (`/api/doctor`): `queue`، `queue/{id}/start`، `queue/{id}/finish`، `tests`، `patients`، `patients/{id}`، `patients/{id}/labs/{labId}`، `PUT visits/{id}` (تصحيح مع السبب)، `PUT/DELETE prescriptions/{id}` (قبل الصرف)، `POST lab-requests/{id}/cancel` (قبل أن يبدأ المختبر).

**المختبر** (`/api/lab`): `requests` (GET/POST)، `options`، `patients`، `requests/{id}/result`، `requests/{id}/confirm`، `requests/{id}/cancel`، `requests/{id}/file`.

**الصيدلية** (`/api/pharmacy`): `prescriptions`، `prescriptions/{id}`، `prescriptions/{id}/dispense`.

**المحاسب** (`/api/accountant`): `invoices`، `invoices/{id}`، `invoices/{id}/payments`، `invoices/{id}/refunds`، `PUT invoices/{id}/discount`، `DELETE invoices/{id}/services/{lineId}`، `refunds-due`، `payments/{id}/receipt`، `cashbox` (الصندوق الفعلي ليوم)، `debts` (مبالغ أيام سابقة).

**المحاسب والمدير:** `GET accountant/revenue`، `GET settlements`، `POST settlements/pay`.

**المدير** (`/api/admin`): `home`، `PUT settings` (ومنها `usdRate`)، `doctors`، `doctors/{id}/schedules`، `schedules/{id}`، `services`، `staff`، `audit`، `file-access`.

القائمة الكاملة: `php artisan route:list --path=api`.

## حالات مهمة للواجهة

- حالة الموعد: `pendingPayment`، `booked`، `waiting`، `inConsult`، `done`، `noShow`، `cancelled`، `needsRebook` (يختار المراجع وقتاً آخر).
- تعطيل طبيب أو تغيير دوامه يعيد `affected` (من وصله إشعار `notified` ومن يجب الاتصال به).
- حالة الوصفة: `ready`، `dispensed`، `expired`، `cancelled`. حالة التحليل: `pending`، `draft`، `confirmed`، `cancelled`.
