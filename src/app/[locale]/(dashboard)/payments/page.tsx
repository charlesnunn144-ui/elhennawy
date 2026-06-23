"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/config";
import { AuthGuard } from "@/components/layout/AuthGuard";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { LoadingPage } from "@/components/ui/Loading";
import { EmptyState } from "@/components/ui/EmptyState";
import { AnimatedBackground } from "@/components/ui/AnimatedBackground";

interface PaymentRecord {
  id: string;
  amount: string;
  method: string;
  status: string;
  fromPhone: string;
  fromName: string;
  receiptImage: string;
  rejectionReason?: string;
  createdAt: string;
  course: { title: string; titleAr: string };
}

export default function PaymentsPage() {
  const locale = useLocale();
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/payments")
      .then((r) => r.json())
      .then((data) => setPayments(data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const statusBadge = (status: string) => {
    const variants: Record<string, "warning" | "success" | "error"> = {
      PENDING: "warning",
      APPROVED: "success",
      REJECTED: "error",
    };
    return (
      <Badge variant={variants[status] || "default"}>
        {t(locale, `payments.${status.toLowerCase()}` as any)}
      </Badge>
    );
  };

  const methodLabel = (method: string) => {
    return method === "VODAFONE_CASH" ? t(locale, "payments.vodafoneCash") : t(locale, "payments.instapay");
  };

  if (loading) return <LoadingPage />;

  return (
    <AuthGuard>
      <div className="min-h-screen flex flex-col">
        <AnimatedBackground />
        <Navbar />
        <main className="flex-1 pt-24 pb-8 relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
              <h1 className="text-3xl font-bold gradient-text">{t(locale, "payments.title")}</h1>
              <p className="text-muted mt-1">{t(locale, "payments.subtitle")}</p>
            </motion.div>

            {payments.length === 0 ? (
              <EmptyState
                icon={<span className="text-6xl">💳</span>}
                title={t(locale, "payments.noPayments")}
                description={t(locale, "payments.subtitle")}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {payments.map((payment, i) => (
                  <motion.div
                    key={payment.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Card>
                      <CardHeader className="flex items-center justify-between">
                        <div>
                          <h3 className="font-bold">{locale === "ar" ? payment.course.titleAr : payment.course.title}</h3>
                          <p className="text-sm text-muted">{methodLabel(payment.method)}</p>
                        </div>
                        {statusBadge(payment.status)}
                      </CardHeader>
                      <CardContent className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted">{t(locale, "payments.amount")}</span>
                          <span className="font-medium">{parseFloat(payment.amount).toFixed(2)} EGP</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted">{t(locale, "payments.fromPhone")}</span>
                          <span>{payment.fromPhone}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted">{t(locale, "payments.fromName")}</span>
                          <span>{payment.fromName}</span>
                        </div>
                        {payment.receiptImage && (
                          <img
                            src={payment.receiptImage}
                            alt="Receipt"
                            className="w-full h-32 object-cover rounded-xl mt-2"
                          />
                        )}
                        {payment.rejectionReason && (
                          <div className="p-3 rounded-xl bg-error/10 border border-error/20 text-sm text-error">
                            <p className="font-medium">{t(locale, "payments.rejectionReason")}:</p>
                            <p>{payment.rejectionReason}</p>
                          </div>
                        )}
                        <p className="text-xs text-muted mt-2">
                          {new Date(payment.createdAt).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US")}
                        </p>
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
