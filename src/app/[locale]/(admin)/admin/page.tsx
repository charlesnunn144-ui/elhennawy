"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/config";
import { AdminGuard } from "@/components/layout/AdminGuard";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { LoadingPage } from "@/components/ui/Loading";
import { AnimatedBackground } from "@/components/ui/AnimatedBackground";
import type { AdminStats } from "@/types";

export default function AdminPage() {
  const locale = useLocale();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then(setStats)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingPage />;

  const statCards = [
    { label: t(locale, "admin.totalUsers"), value: stats?.totalUsers ?? 0, icon: "👥", gradient: "from-blue-500 to-purple-500" },
    { label: t(locale, "admin.totalRevenue"), value: `${(stats?.totalRevenue ?? 0).toFixed(2)} EGP`, icon: "💰", gradient: "from-green-500 to-emerald-500" },
    { label: t(locale, "admin.pendingPayments"), value: stats?.pendingPayments ?? 0, icon: "⏳", gradient: "from-yellow-500 to-orange-500" },
    { label: t(locale, "admin.activeSubscriptions"), value: stats?.activeSubscriptions ?? 0, icon: "✅", gradient: "from-teal-500 to-cyan-500" },
  ];

  return (
    <AdminGuard>
      <div className="min-h-screen flex flex-col">
        <AnimatedBackground />
        <Navbar />
        <main className="flex-1 pt-24 pb-8 relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
              <h1 className="text-3xl font-bold gradient-text">{t(locale, "admin.title")}</h1>
              <p className="text-muted mt-1">{t(locale, "admin.dashboard")}</p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {statCards.map((stat, i) => (
                <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                  <Card>
                    <CardHeader className="flex items-center justify-between">
                      <span className="text-2xl">{stat.icon}</span>
                    </CardHeader>
                    <CardContent>
                      <p className="text-2xl font-bold">{stat.value}</p>
                      <p className="text-sm text-muted">{stat.label}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <AdminNavCard href={`/${locale}/admin/payments`} icon="💳" title={t(locale, "admin.payments")} />
              <AdminNavCard href={`/${locale}/admin/users`} icon="👥" title={t(locale, "admin.users")} />
              <AdminNavCard href={`/${locale}/admin/courses`} icon="📚" title={t(locale, "admin.courses")} />
              <AdminNavCard href={`/${locale}/admin/ai`} icon="🤖" title={t(locale, "admin.ai")} />
              <AdminNavCard href={`/${locale}/admin/notifications`} icon="🔔" title={t(locale, "admin.notifications")} />
              <AdminNavCard href={`/${locale}/admin/settings`} icon="⚙️" title={t(locale, "admin.settings")} />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </AdminGuard>
  );
}

function AdminNavCard({ href, icon, title }: { href: string; icon: string; title: string }) {
  return (
    <a href={href}>
      <Card hover>
        <CardContent className="flex items-center gap-4 py-6">
          <span className="text-3xl">{icon}</span>
          <p className="text-lg font-bold">{title}</p>
        </CardContent>
      </Card>
    </a>
  );
}
