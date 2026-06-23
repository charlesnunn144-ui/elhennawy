"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/config";
import { AdminGuard } from "@/components/layout/AdminGuard";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { LoadingPage } from "@/components/ui/Loading";
import { AnimatedBackground } from "@/components/ui/AnimatedBackground";

interface AiUsageEntry {
  id: string;
  assistantType: string;
  query: string;
  response: string;
  tokensUsed: number;
  createdAt: string;
  user: { name: string; phone: string };
}

export default function AdminAIPage() {
  const locale = useLocale();
  const [usageData, setUsageData] = useState<AiUsageEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/ai")
      .then((r) => r.json())
      .then((data) => setUsageData(data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingPage />;

  return (
    <AdminGuard>
      <div className="min-h-screen flex flex-col">
        <AnimatedBackground />
        <Navbar />
        <main className="flex-1 pt-24 pb-8 relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
              <h1 className="text-3xl font-bold gradient-text">{t(locale, "admin.ai")}</h1>
            </motion.div>
            {usageData.length === 0 ? (
              <p className="text-muted text-center py-16">لا توجد بيانات استخدام</p>
            ) : (
              <div className="space-y-2">
                {usageData.map((entry) => (
                  <Card key={entry.id}>
                    <CardContent>
                      <div className="flex items-start gap-3">
                        <Badge variant={entry.assistantType === "CHEMISTRY" ? "info" : "default"}>
                          {entry.assistantType}
                        </Badge>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{entry.query}</p>
                          <p className="text-xs text-muted truncate">{entry.response}</p>
                          <p className="text-xs text-muted mt-1">
                            {entry.user?.name} | {entry.tokensUsed || 0} tokens | {new Date(entry.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </main>
        <Footer />
      </div>
    </AdminGuard>
  );
}
