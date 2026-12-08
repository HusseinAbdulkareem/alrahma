import "@fontsource-variable/cairo";
import "./globals.css";
import Providers from "@/components/layout/Providers";

export const metadata = {
  title: "مجمع الرحمة الطبي · بوابة المراجعين",
  description: "احجز موعدك وتابع ملفك الطبي",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
