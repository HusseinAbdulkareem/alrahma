// ⚠️ إعدادات المجمع: بدّل القيم المؤشّرة بـ TODO بالمعلومات الحقيقية.

export const site = {
  // TODO: رقم افتراضي من النظام، بدّله بالرقم الحقيقي
  phone: "07711112222",
  // TODO: رقم واتساب بالصيغة الدولية بدون + (مثال 9647711112222)، اتركه فارغ لإخفاء الزر
  whatsapp: "",
  // TODO: العنوان التفصيلي
  address: { ar: "كربلاء المقدسة، العراق", en: "Holy Karbala, Iraq" },
  // TODO: رابط تضمين خريطة كوكل (Google Maps > Share > Embed a map > src)
  mapEmbedUrl:
    "https://www.google.com/maps?q=Karbala,Iraq&z=13&output=embed",
  // TODO: روابط السوشيال، اتركها فارغة لإخفائها
  social: {
    facebook: "",
    instagram: "",
    tiktok: "",
  },
  // TODO: رابط موقع الحجز (alrahma-client) وروابط المتاجر
  bookingUrl: "#",
  appStoreUrl: "#",
  playStoreUrl: "#",

  copyrightYear: 2026,
  depositIqd: 10000,
  hours: { from: 9, to: 21, days: 6 },
  bookingWindowDays: 7,
  cancelBeforeHours: 3,
  noShowBanDays: 15,
  prescriptionValidDays: 7,
};

// ⚠️ بيانات تجريبية: بدّلها بأسماء وصور الأطباء الحقيقيين.
// الصور توضع بـ public/doctors/ وتكتب هنا مثل "/doctors/dr-ali.jpg"
export const doctors = [
  {
    name: { ar: "د. اسم الطبيب", en: "Dr. Doctor Name" },
    specialty: { ar: "جراحة العظام والمفاصل", en: "Orthopedics" },
    photo: "",
  },
  {
    name: { ar: "د. اسم الطبيب", en: "Dr. Doctor Name" },
    specialty: { ar: "الباطنية", en: "Internal Medicine" },
    photo: "",
  },
  {
    name: { ar: "د. اسم الطبيبة", en: "Dr. Doctor Name" },
    specialty: { ar: "النسائية والتوليد", en: "Obstetrics & Gynecology" },
    photo: "",
  },
  {
    name: { ar: "د. اسم الطبيب", en: "Dr. Doctor Name" },
    specialty: { ar: "طب الأطفال", en: "Pediatrics" },
    photo: "",
  },
];
