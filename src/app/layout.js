import { Cairo } from "next/font/google";
import "./globals.css";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  display: "swap",
});

export const metadata = {
  title: "مجمع الرحمة الطبي | احجز موعدك في دقيقة",
  description:
    "مجمع الرحمة الطبي في كربلاء المقدسة: عيادات ومختبر وصيدلية. احجز موعدك عبر الإنترنت وتابع ملفك الطبي من خلال التطبيق.",
  icons: { icon: "/logo.png" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
