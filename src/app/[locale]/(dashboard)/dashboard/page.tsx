"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/config";
import { AuthGuard } from "@/components/layout/AuthGuard";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { LoadingSpinner } from "@/components/ui/Loading";
import { AnimatedBackground } from "@/components/ui/AnimatedBackground";
import type { DashboardStats } from "@/types";

export default function DashboardPage() {
  const locale = useLocale();
  const { data: session } = useSession();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then((res) => res.json())
      .then((data) => setStats(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const user = session?.user;

  const statCards = [
    {
      label: t(locale, "dashboard.totalCourses"),
      value: stats?.totalCourses ?? 0,
      icon: "📚",
      gradient: "from-blue-500 to-purple-500",
    },
    {
      label: t(locale, "dashboard.activeSubscriptions"),
      value: stats?.activeSubscriptions ?? 0,
      icon: "✅",
      gradient: "from-green-500 to-emerald-500",
    },
    {
      label: t(locale, "dashboard.completedExams"),
      value: stats?.completedExams ?? 0,
      icon: "📝",
      gradient: "from-orange-500 to-red-500",
    },
    {
      label: t(locale, "dashboard.yourRank"),
      value: stats?.ranking ? `#${stats.ranking}` : "-",
      icon: "🏆",
      gradient: "from-yellow-500 to-orange-500",
    },
  ];

  return (
    <AuthGuard>
      <div className="min-h-screen flex flex-col">
        <AnimatedBackground />
        <Navbar />
        <main className="flex-1 pt-24 pb-8 relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <h1 className="text-3xl font-bold gradient-text">
                {t(locale, "dashboard.welcome")}, {user?.name || "طالب"}
              </h1>
              <p className="text-muted mt-1">{t(locale, "dashboard.stats")}</p>
            </motion.div>

            {loading ? (
              <div className="flex justify-center py-12">
                <LoadingSpinner size="lg" />
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                  {statCards.map((stat, i) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                    >
                      <Card>
                        <CardHeader className="flex items-center justify-between">
                          <span className="text-2xl">{stat.icon}</span>
                          <Badge variant="gradient" className={`bg-gradient-to-r ${stat.gradient}`}>
                            {stat.value}
                          </Badge>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-muted">{stat.label}</p>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <h2 className="text-lg font-bold">{t(locale, "dashboard.quickActions")}</h2>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <Link href={`/${locale}/courses`}>
                        <Button variant="outline" className="w-full justify-start">
                          📚 {t(locale, "dashboard.browseCourses")}
                        </Button>
                      </Link>
                      <Link href={`/${locale}/ai`}>
                        <Button variant="outline" className="w-full justify-start">
                          🤖 {t(locale, "dashboard.tryAI")}
                        </Button>
                      </Link>
                      <Link href={`/${locale}/rankings`}>
                        <Button variant="outline" className="w-full justify-start">
                          🏆 {t(locale, "dashboard.viewRankings")}
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <h2 className="text-lg font-bold">{t(locale, "dashboard.upcomingExams")}</h2>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted text-sm py-8 text-center">
                        {t(locale, "common.noData")}
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}
          </div>
        </main>
        <Footer />
      </div>
    </AuthGuard>
  );
}
