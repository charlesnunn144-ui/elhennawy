"use client";

import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/config";
import { AdminGuard } from "@/components/layout/AdminGuard";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent } from "@/components/ui/Card";
import { AnimatedBackground } from "@/components/ui/AnimatedBackground";

export default function AdminSettingsPage() {
  const locale = useLocale();

  return (
    <AdminGuard>
      <div className="min-h-screen flex flex-col">
        <AnimatedBackground />
        <Navbar />
        <main className="flex-1 pt-24 pb-8 relative z-10">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <div className="mb-8">
              <h1 className="text-3xl font-bold gradient-text">{t(locale, "admin.settings")}</h1>
            </div>
            <Card>
              <CardContent className="space-y-4">
                <div className="p-4 rounded-2xl glass">
                  <p className="text-sm font-medium mb-1">Payment Numbers</p>
                  <p className="text-sm text-muted">Vodafone Cash / InstaPay: 01098241775</p>
                </div>
                <div className="p-4 rounded-2xl glass">
                  <p className="text-sm font-medium mb-1">Support</p>
                  <p className="text-sm text-muted">WhatsApp: 01098241775 | Telegram: @+201098241775</p>
                </div>
                <div className="p-4 rounded-2xl glass">
                  <p className="text-sm font-medium mb-1">Platform Version</p>
                  <p className="text-sm text-muted">Al-Hennawy LMS v1.0.0</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
        <Footer />
      </div>
    </AdminGuard>
  );
}
