"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/config";
import { AdminGuard } from "@/components/layout/AdminGuard";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { LoadingPage } from "@/components/ui/Loading";
import { AnimatedBackground } from "@/components/ui/AnimatedBackground";

interface PaymentRequest {
  id: string;
  amount: string;
  method: string;
  status: string;
  fromPhone: string;
  fromName: string;
  receiptImage: string;
  rejectionReason: string | null;
  createdAt: string;
  user: { id: string; name: string; phone: string };
  course: { id: string; title: string; titleAr: string };
}

export default function AdminPaymentsPage() {
  const locale = useLocale();
  const [payments, setPayments] = useState<PaymentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPayment, setSelectedPayment] = useState<PaymentRequest | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  const fetchPayments = () => {
    fetch("/api/admin/payments")
      .then((r) => r.json())
      .then((data) => setPayments(data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPayments(); }, []);

  const handleReview = async (id: string, status: "APPROVED" | "REJECTED") => {
    if (status === "REJECTED" && !rejectionReason.trim()) {
      toast.error("الرجاء كتابة سبب الرفض");
      return;
    }

    try {
      const res = await fetch(`/api/admin/payments/${id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, rejectionReason: status === "REJECTED" ? rejectionReason : undefined }),
      });

      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error || "حدث خطأ");
        return;
      }

      toast.success(status === "APPROVED" ? "تم قبول الطلب" : "تم رفض الطلب");
      setShowModal(false);
      setSelectedPayment(null);
      setRejectionReason("");
      fetchPayments();
    } catch {
      toast.error("حدث خطأ");
    }
  };

  const statusBadge = (status: string) => {
    const variants: Record<string, "warning" | "success" | "error"> = { PENDING: "warning", APPROVED: "success", REJECTED: "error" };
    return <Badge variant={variants[status] || "default"}>{status}</Badge>;
  };

  if (loading) return <LoadingPage />;

  const pendingPayments = payments.filter((p) => p.status === "PENDING");
  const reviewedPayments = payments.filter((p) => p.status !== "PENDING");

  return (
    <AdminGuard>
      <div className="min-h-screen flex flex-col">
        <AnimatedBackground />
        <Navbar />
        <main className="flex-1 pt-24 pb-8 relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
              <h1 className="text-3xl font-bold gradient-text">{t(locale, "admin.payments")}</h1>
            </motion.div>

            {pendingPayments.length > 0 && (
              <div className="mb-8">
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-warning animate-pulse" />
                  طلبات معلقة ({pendingPayments.length})
                </h2>
                <div className="space-y-3">
                  {pendingPayments.map((p) => (
                    <Card key={p.id} className="border-warning/30">
                      <CardContent className="flex items-center justify-between gap-4">
                        <div className="flex-1">
                          <p className="font-bold">{p.user.name}</p>
                          <p className="text-sm text-muted">{locale === "ar" ? p.course.titleAr : p.course.title}</p>
                          <p className="text-xs text-muted">{p.fromPhone} - {p.fromName} - {parseFloat(p.amount).toFixed(2)} EGP</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="primary" onClick={() => handleReview(p.id, "APPROVED")}>
                            {t(locale, "admin.approve")}
                          </Button>
                          <Button size="sm" variant="danger" onClick={() => { setSelectedPayment(p); setShowModal(true); }}>
                            {t(locale, "admin.reject")}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {reviewedPayments.length > 0 && (
              <div>
                <h2 className="text-lg font-bold mb-4">السجل</h2>
                <div className="space-y-2">
                  {reviewedPayments.map((p) => (
                    <Card key={p.id}>
                      <CardContent className="flex items-center justify-between">
                        <div>
                          <p className="font-bold text-sm">{p.user.name}</p>
                          <p className="text-xs text-muted">{locale === "ar" ? p.course.titleAr : p.course.title}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          {statusBadge(p.status)}
                          <span className="text-sm">{parseFloat(p.amount).toFixed(2)} EGP</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>
        <Footer />

        <Modal isOpen={showModal} onClose={() => setShowModal(false)}>
          <div className="space-y-4">
            <h3 className="font-bold">سبب الرفض</h3>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-card border border-border text-foreground focus:outline-none focus:border-primary min-h-[100px]"
              placeholder="اكتب سبب الرفض..."
            />
            <div className="flex gap-3">
              <Button variant="ghost" className="flex-1" onClick={() => setShowModal(false)}>
                {t(locale, "common.cancel")}
              </Button>
              <Button variant="danger" className="flex-1" onClick={() => selectedPayment && handleReview(selectedPayment.id, "REJECTED")}>
                {t(locale, "admin.reject")}
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </AdminGuard>
  );
}
