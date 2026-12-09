import { site } from "@/config/site";

const deposit = site.depositIqd.toLocaleString("en-US");

export const dictionary = {
  ar: {
    dir: "rtl",
    brand: "مجمع الرحمة الطبي",
    switchLang: "English",
    nav: {
      services: "خدماتنا",
      how: "طريقة الحجز",
      features: "المزايا",
      doctors: "أطباؤنا",
      faq: "الأسئلة الشائعة",
      contact: "اتصل بنا",
    },
    cta: { book: "احجز موعدًا", app: "حمّل التطبيق", call: "اتصل بنا" },
    hero: {
      badge: "كربلاء المقدسة",
      title1: "احجز موعدك في دقيقة،",
      title2: "وملفك الطبي بين يديك",
      text: "عيادات ومختبر وصيدلية تحت سقف واحد. احجز موعدك عبر الإنترنت لنفسك أو لأفراد أسرتك، وتابع زياراتك وتحاليلك ووصفاتك الطبية من خلال التطبيق.",
      card: {
        title: "تم تأكيد موعدك",
        doctor: "د. اسم الطبيب",
        specialty: "كشف جديد",
        when: "الأحد، الساعة 10:30 صباحًا",
        paid: `تم دفع العربون ${deposit} د.ع`,
        notify: "نتيجة تحليلك جاهزة",
      },
    },
    stats: [
      { value: `${site.hours.days}`, label: "أيام عمل في الأسبوع" },
      { value: `${site.hours.to - site.hours.from}`, label: "ساعة يوميًا، من 9 صباحًا حتى 9 مساءً" },
      { value: `${site.bookingWindowDays}`, label: "أيام للحجز المسبق" },
      { value: "4", label: "خطوات لإتمام الحجز" },
    ],
    services: {
      eyebrow: "خدماتنا",
      title: "كل ما تحتاجه في مكان واحد",
      items: [
        {
          icon: "stethoscope",
          title: "العيادات والأطباء",
          text: "كشف جديد ومراجعة، من التاسعة صباحًا حتى التاسعة مساءً، ستة أيام في الأسبوع، مع نظام انتظار منظَّم.",
        },
        {
          icon: "flask",
          title: "المختبر والتحاليل",
          text: "تصل نتيجتك إلى ملفك الطبي مع المعدل الطبيعي، مع بيان ما إذا كانت القيمة طبيعية أو مرتفعة أو منخفضة.",
        },
        {
          icon: "pill",
          title: "صيدلية المجمع",
          text: "اصرف وصفتك الطبية من صيدلية المجمع، مع إمكانية الصرف الجزئي، وتبقى الوصفة صالحة سبعة أيام.",
        },
      ],
    },
    how: {
      eyebrow: "طريقة الحجز",
      title: "موعدك في أربع خطوات فقط",
      steps: [
        { title: "لمن الحجز؟", text: "لنفسك أو لأحد أفراد أسرتك من الحساب نفسه." },
        { title: "اختر الطبيب", text: "بحسب التخصص الذي تحتاجه." },
        { title: "اليوم والوقت", text: `أي وقت متاح خلال الأيام ${site.bookingWindowDays === 7 ? "السبعة" : site.bookingWindowDays} القادمة.` },
        { title: "راجِع وأكِّد", text: `ادفع العربون ${deposit} د.ع ليتم تأكيد موعدك.` },
      ],
    },
    features: {
      eyebrow: "مزايا التطبيق",
      title: "صحة أسرتك كلها في تطبيق واحد",
      text: "تطبيق للهاتف المحمول (iOS وAndroid) وموقع إلكتروني يقدّمان الخدمات نفسها. سجّل دخولك برقم هاتفك ورمز التحقق، دون الحاجة إلى كلمة مرور.",
      items: [
        {
          icon: "family",
          title: "الحجز لأفراد الأسرة",
          text: "احجز لابنك أو ابنتك أو والدتك من الحساب نفسه.",
        },
        {
          icon: "card",
          title: "دفع العربون إلكترونيًا",
          text: `عربون قدره ${deposit} د.ع يؤكّد موعدك، ويُخصم من أجرة الكشف.`,
        },
        {
          icon: "calendar",
          title: "مرونة في الإلغاء والتعديل",
          text: `عدّل موعدك أو ألغِه قبل ${site.cancelBeforeHours} ساعات على الأقل، ويُعاد إليك المبلغ.`,
        },
        {
          icon: "file",
          title: "ملفك الطبي الرقمي",
          text: "الزيارات والتشخيصات والوصفات والتحاليل، محفوظة كلها في مكان واحد.",
        },
        {
          icon: "bell",
          title: "إشعارات فورية",
          text: "تصلك إشعارات تأكيد الحجز وجاهزية النتائج والوصفات أولًا بأول.",
        },
        {
          icon: "phone",
          title: "دخول دون كلمة مرور",
          text: "يكفي رقم هاتفك ورمز التحقق (OTP).",
        },
      ],
    },
    doctors: {
      eyebrow: "أطباؤنا",
      title: "نخبة من الأطباء في خدمتك",
      book: "احجز",
    },
    faq: {
      eyebrow: "الأسئلة الشائعة",
      title: "هل لديك سؤال؟",
      items: [
        {
          q: "كم يبلغ العربون؟ وهل يُخصم من أجرة الكشف؟",
          a: `يبلغ العربون ${deposit} د.ع، ويُخصم من أجرة الكشف.`,
        },
        {
          q: "ماذا يحدث إذا لم أدفع العربون؟",
          a: "يُحجز الموعد مؤقتًا إلى حين الدفع، وإذا لم يتم الدفع يصبح الوقت متاحًا لغيرك.",
        },
        {
          q: "هل يمكنني إلغاء موعدي أو تعديله؟",
          a: `نعم، قبل الموعد بـ ${site.cancelBeforeHours} ساعات على الأقل، وعند الإلغاء خلال هذه المدة يُعاد إليك المبلغ.`,
        },
        {
          q: "ماذا يحدث إذا لم أحضر في موعدي؟",
          a: `إذا تغيّبت عن موعدك دون إلغائه، يُمنع الحساب من الحجز مدة ${site.noShowBanDays} يومًا.`,
        },
        {
          q: "ما مدة صلاحية الوصفة الطبية؟",
          a: `الوصفة صالحة مدة ${site.prescriptionValidDays} أيام، وإذا لم تتوفر بعض الأدوية، يُصرف الباقي لاحقًا خلال المدة نفسها.`,
        },
        {
          q: "هل يمكنني الحجز لأحد أفراد أسرتي؟",
          a: "نعم، يمكنك إضافة أفراد أسرتك إلى حسابك والحجز لهم، ولكل منهم ملفه الطبي الخاص.",
        },
        {
          q: "كيف أدفع؟",
          // TODO: اكتب طرق الدفع المفعّلة فعلاً
          a: "يُدفع العربون إلكترونيًا بالبطاقة عبر التطبيق أو الموقع، ويُسدَّد الباقي لدى قسم المحاسبة في المجمع.",
        },
        {
          q: "إذا حذفت حسابي، هل يُحذف ملفي الطبي؟",
          a: "يمكنك حذف حسابك في أي وقت، ويبقى ملفك الطبي محفوظًا لدى المجمع.",
        },
      ],
    },
    contact: {
      eyebrow: "اتصل بنا",
      title: "نحن هنا لخدمتك",
      phone: "الهاتف",
      address: "العنوان",
      hours: "أوقات الدوام",
      hoursValue: "من السبت إلى الخميس، من 9 صباحًا حتى 9 مساءً",
      whatsapp: "واتساب",
    },
    appBanner: {
      title: "حمّل تطبيق مجمع الرحمة",
      text: "احجز وادفع وتابع ملفك الطبي من هاتفك المحمول.",
      ios: "App Store",
      android: "Google Play",
      iosSub: "حمّله من",
      androidSub: "متوفر على",
    },
    footer: { rights: "جميع الحقوق محفوظة" },
    currency: "د.ع",
  },

  en: {
    dir: "ltr",
    brand: "Alrahma Medical Complex",
    switchLang: "العربية",
    nav: {
      services: "Services",
      how: "How to book",
      features: "Features",
      doctors: "Doctors",
      faq: "FAQ",
      contact: "Contact",
    },
    cta: { book: "Book appointment", app: "Get the app", call: "Call us" },
    hero: {
      badge: "Holy Karbala",
      title1: "Book in a minute,",
      title2: "your medical file in your pocket",
      text: "Clinics, laboratory and pharmacy under one roof. Book online for yourself or your family, and follow your visits, lab results and prescriptions from the app.",
      card: {
        title: "Appointment confirmed",
        doctor: "Dr. Doctor Name",
        specialty: "New visit",
        when: "Sunday, 10:30 AM",
        paid: `Deposit paid: ${deposit} IQD`,
        notify: "Your lab result is ready",
      },
    },
    stats: [
      { value: `${site.hours.days}`, label: "days a week" },
      { value: `${site.hours.to - site.hours.from}`, label: "hours daily, 9 AM to 9 PM" },
      { value: `${site.bookingWindowDays}`, label: "days advance booking" },
      { value: "4", label: "steps to book" },
    ],
    services: {
      eyebrow: "Our services",
      title: "Everything you need in one place",
      items: [
        {
          icon: "stethoscope",
          title: "Clinics & doctors",
          text: "New visits and follow-ups, 9 AM to 9 PM, six days a week, with an organized waiting queue.",
        },
        {
          icon: "flask",
          title: "Laboratory",
          text: "Results go straight to your file with reference ranges, flagged as normal, high or low.",
        },
        {
          icon: "pill",
          title: "In-house pharmacy",
          text: "Fill your prescription at our pharmacy, with partial dispensing. Prescriptions are valid for 7 days.",
        },
      ],
    },
    how: {
      eyebrow: "How to book",
      title: "Your appointment in four steps",
      steps: [
        { title: "Who is it for?", text: "You, or a family member on the same account." },
        { title: "Pick a doctor", text: "By the specialty you need." },
        { title: "Day & time", text: `Any free slot in the next ${site.bookingWindowDays} days.` },
        { title: "Review & confirm", text: `Pay the ${deposit} IQD deposit and you're set.` },
      ],
    },
    features: {
      eyebrow: "App features",
      title: "Your whole family's health in one app",
      text: "Mobile app (iOS & Android) and website with the same services. Sign in with your phone number and a one-time code, no password.",
      items: [
        { icon: "family", title: "Family booking", text: "Book for your son, daughter or mother from one account." },
        { icon: "card", title: "Online deposit", text: `${deposit} IQD confirms your slot and is deducted from the fee.` },
        { icon: "calendar", title: "Flexible changes", text: `Cancel or reschedule up to ${site.cancelBeforeHours} hours before and get refunded.` },
        { icon: "file", title: "Digital medical file", text: "Visits, diagnoses, prescriptions and lab results in one place." },
        { icon: "bell", title: "Instant notifications", text: "Booking confirmations, ready results and prescriptions." },
        { icon: "phone", title: "Passwordless sign-in", text: "Just your phone number and an OTP code." },
      ],
    },
    doctors: { eyebrow: "Our doctors", title: "Experienced doctors at your service", book: "Book" },
    faq: {
      eyebrow: "FAQ",
      title: "Questions?",
      items: [
        { q: "How much is the deposit? Is it deducted from the fee?", a: `The deposit is ${deposit} IQD and it is deducted from the consultation fee.` },
        { q: "What if I don't pay the deposit?", a: "The slot is held temporarily until you pay. If you don't, it becomes available again." },
        { q: "Can I cancel or reschedule?", a: `Yes, at least ${site.cancelBeforeHours} hours before the appointment, and the deposit is refunded.` },
        { q: "What if I miss my appointment?", a: `Missing an appointment without cancelling blocks booking for ${site.noShowBanDays} days.` },
        { q: "How long is a prescription valid?", a: `${site.prescriptionValidDays} days. If some medicines are unavailable, the rest can be dispensed later within that period.` },
        { q: "Can I book for my family?", a: "Yes. Add family members to your account and book for them; each has their own medical file." },
        { q: "How do I pay?", a: "Pay online by card in the app or website; the rest is paid at the reception desk." },
        { q: "If I delete my account, is my medical file lost?", a: "You can delete your account anytime; your medical file stays safely kept at the complex." },
      ],
    },
    contact: {
      eyebrow: "Contact us",
      title: "We're here for you",
      phone: "Phone",
      address: "Address",
      hours: "Working hours",
      hoursValue: "Saturday to Thursday, 9 AM to 9 PM",
      whatsapp: "WhatsApp",
    },
    appBanner: {
      title: "Get the Alrahma app",
      text: "Book, pay, and follow your medical file from your phone.",
      ios: "App Store",
      android: "Google Play",
      iosSub: "Download on the",
      androidSub: "Get it on",
    },
    footer: { rights: "All rights reserved" },
    currency: "IQD",
  },
};
