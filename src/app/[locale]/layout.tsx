import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Cairo } from "next/font/google";
import "@/app/globals.css";
import { LocaleProvider } from "@/components/layout/LocaleProvider";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { Toaster } from "react-hot-toast";
import { SessionProvider } from "@/components/layout/SessionProvider";
import LocaleDirScript from "@/components/layout/LocaleDirScript";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic"],
});

export const metadata: Metadata = {
  title: "الحناوي - منصة الكيمياء",
  description: "منصة تعليمية متكاملة لتعلم الكيمياء بأساليب حديثة ومبتكرة",
  keywords: ["كيمياء", "تعليم", "منصة تعليمية", "الحناوي", "chemistry", "LMS"],
  authors: [{ name: "Al-Hennawy Platform" }],
  openGraph: {
    title: "الحناوي - منصة الكيمياء",
    description: "منصة تعليمية متكاملة لتعلم الكيمياء",
    type: "website",
    locale: "ar_EG",
  },
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <>
      <LocaleDirScript dir={dir} lang={locale} />
      <div className={`${geistSans.variable} ${geistMono.variable} ${cairo.variable} h-full antialiased`}>
        <SessionProvider>
          <ThemeProvider>
            <LocaleProvider locale={locale}>
              {children}
              <Toaster
                position={locale === "ar" ? "top-left" : "top-right"}
                toastOptions={{
                  duration: 4000,
                  style: {
                    background: "var(--card)",
                    color: "var(--foreground)",
                    border: "1px solid var(--border)",
                    backdropFilter: "blur(20px)",
                    borderRadius: "1rem",
                  },
                }}
              />
            </LocaleProvider>
          </ThemeProvider>
        </SessionProvider>
      </div>
    </>
  );
}
