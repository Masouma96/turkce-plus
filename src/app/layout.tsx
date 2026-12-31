import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { LanguageProvider } from "@/components/LanguageProvider";
import SiteChrome from "@/components/SiteChrome";
import { getAppLanguage } from "@/lib/language";
import "./globals.css";

export const metadata: Metadata = {
  title: "Türkçe Plus | آموزش ترکی استانبولی",
  description: "ترکی استانبولی را با درس‌های کوتاه، واژه‌ها و تمرین‌های تعاملی بیاموزید.",
};

export const instant = false;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const lang = await getAppLanguage();
  const isDari = lang === 'prs';

  return (
    <html
      lang={isDari ? 'fa-AF' : 'en'}
      dir={isDari ? 'rtl' : 'ltr'}
      className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col"><LanguageProvider key={lang} initialLang={lang}><SiteChrome lang={lang}>{children}</SiteChrome></LanguageProvider></body>
    </html>
  );
}
