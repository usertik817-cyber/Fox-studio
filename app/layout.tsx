import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FAX STUDIO | بساز، بدون محدودیت",
  description: "محیطی برای ساخت وب‌سایت، اپلیکیشن و بازی؛ از ایده تا اجرا.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fa" dir="rtl"><body>{children}</body></html>;
}
