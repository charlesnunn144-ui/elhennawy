"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/config";
import { AuthGuard } from "@/components/layout/AuthGuard";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { LoadingPage } from "@/components/ui/Loading";
import { EmptyState } from "@/components/ui/EmptyState";
import { AnimatedBackground } from "@/components/ui/AnimatedBackground";

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  titleAr: string;
  message: string;
  messageAr: string;
  isRead: boolean;
  link: string | null;
  createdAt: string;
}

export default function NotificationsPage() {
  const locale = useLocale();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = () => {
    fetch("/api/notifications")
      .then((r) => r.json())
      .then((data) => setNotifications(data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchNotifications(); }, []);

  const handleMarkAllRead = async () => {
    await fetch("/api/notifications/read-all", { method: "POST" });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleMarkRead = async (id: string) => {
    await fetch(`/api/notifications/${id}/read`, { method: "POST" });
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const getTypeIcon = (type: string) => {
    const icons: Record<string, string> = {
      SUBSCRIPTION_APPROVED: "✅",
      SUBSCRIPTION_REJECTED: "❌",
      NEW_LESSON: "📚",
      NEW_EXAM: "📝",
      EXAM_REMINDER: "⏰",
      LESSONS_BACKLOG: "📖",
      PLATFORM_UPDATE: "🔄",
      GENERAL: "📢",
    };
    return icons[type] || "📢";
  };

  if (loading) return <LoadingPage />;

  return (
    <AuthGuard>
      <div className="min-h-screen flex flex-col">
        <AnimatedBackground />
        <Navbar />
        <main className="flex-1 pt-24 pb-8 relative z-10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold gradient-text">{t(locale, "notifications.title")}</h1>
                <p className="text-muted mt-1">{t(locale, "notifications.subtitle")}</p>
              </div>
              {notifications.some((n) => !n.isRead) && (
                <Button variant="ghost" size="sm" onClick={handleMarkAllRead}>
                  {t(locale, "notifications.markAllAsRead")}
                </Button>
              )}
            </motion.div>

            {notifications.length === 0 ? (
              <EmptyState
                icon={<span className="text-6xl">🔔</span>}
                title={t(locale, "notifications.noNotifications")}
              />
            ) : (
              <div className="space-y-2">
                {notifications.map((notif, i) => (
                  <motion.div
                    key={notif.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.02 }}
                  >
                    <Card className={`${!notif.isRead ? "border-primary/30 bg-primary/5" : ""}`}>
                      <CardContent className="flex items-start gap-4">
                        <span className="text-2xl mt-1">{getTypeIcon(notif.type)}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-bold text-sm">
                              {locale === "ar" ? notif.titleAr : notif.title}
                            </p>
                            {!notif.isRead && <Badge variant="info">{t(locale, "notifications.unread")}</Badge>}
                          </div>
                          <p className="text-sm text-muted">
                            {locale === "ar" ? notif.messageAr : notif.message}
                          </p>
                          <div className="flex items-center gap-3 mt-2">
                            <span className="text-xs text-muted">
                              {new Date(notif.createdAt).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US")}
                            </span>
                            {!notif.isRead && (
                              <button
                                onClick={() => handleMarkRead(notif.id)}
                                className="text-xs text-primary hover:underline"
                              >
                                {t(locale, "notifications.markAsRead")}
                              </button>
                            )}
                            {notif.link && (
                              <Link href={notif.link} className="text-xs text-primary hover:underline">
                                {t(locale, "common.viewAll")}
                              </Link>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </main>
        <Footer />
      </div>
    </AuthGuard>
  );
}
