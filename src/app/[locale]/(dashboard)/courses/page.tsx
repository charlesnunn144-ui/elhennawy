"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";
import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/config";
import { AuthGuard } from "@/components/layout/AuthGuard";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { LoadingPage, CardSkeleton } from "@/components/ui/Loading";
import { Modal } from "@/components/ui/Modal";
import { AnimatedBackground } from "@/components/ui/AnimatedBackground";
import type { Course } from "@/types";

export default function CoursesPage() {
  const locale = useLocale();
  const [courses, setCourses] = useState<Course[]>([]);
  const [subscriptions, setSubscriptions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [showPayment, setShowPayment] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/courses").then((r) => r.json()),
      fetch("/api/subscriptions").then((r) => r.json()),
    ])
      .then(([coursesData, subsData]) => {
        setCourses(coursesData.data || []);
        setSubscriptions(subsData.data?.map((s: any) => s.courseId) || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSubscribe = (course: Course) => {
    setSelectedCourse(course);
    setShowPayment(true);
  };

  const getGradeCourses = (grade: string) => {
    return courses.filter((c) => c.grade === grade);
  };

  const gradeKeys = ["GRADE_3_PREPARATORY", "GRADE_1_SECONDARY", "GRADE_2_SECONDARY", "GRADE_3_SECONDARY"];

  if (loading) return <LoadingPage />;

  return (
    <AuthGuard>
      <div className="min-h-screen flex flex-col">
        <AnimatedBackground />
        <Navbar />
        <main className="flex-1 pt-24 pb-8 relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
              <h1 className="text-3xl font-bold gradient-text">{t(locale, "courses.title")}</h1>
              <p className="text-muted mt-1">{t(locale, "courses.subtitle")}</p>
            </motion.div>

            {gradeKeys.map((gradeKey) => {
              const gradeCourses = getGradeCourses(gradeKey);
              if (gradeCourses.length === 0) return null;
              return (
                <div key={gradeKey} className="mb-10">
                  <h2 className="text-xl font-bold mb-4 text-foreground">
                    {t(locale, "grades." + gradeKey as any)}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {gradeCourses.map((course, i) => (
                      <motion.div
                        key={course.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                      >
                        <Card glow>
                          <CardHeader>
                            <div className="aspect-video rounded-xl bg-gradient-to-br from-primary/20 via-secondary/20 to-accent/20 flex items-center justify-center mb-3">
                              <span className="text-4xl">🧪</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <Badge variant="gradient" className="bg-gradient-to-r from-primary to-secondary">
                                {course.courseType === "ARABIC" ? t(locale, "auth.arabic") : t(locale, "auth.languages")}
                              </Badge>
                              <span className="text-sm font-bold text-primary">
                                {parseFloat(course.price.toString()).toFixed(2)} EGP
                              </span>
                            </div>
                            <h3 className="text-lg font-bold mt-2">
                              {locale === "ar" ? course.titleAr : course.title}
                            </h3>
                            <p className="text-sm text-muted line-clamp-2">
                              {locale === "ar" ? course.descriptionAr : course.description}
                            </p>
                          </CardHeader>
                          <CardFooter>
                            {subscriptions.includes(course.id) ? (
                              <Link href={`/${locale}/courses/${course.id}`} className="w-full">
                                <Button className="w-full" variant="secondary">
                                  {t(locale, "courses.continueCourse")}
                                </Button>
                              </Link>
                            ) : (
                              <Button className="w-full" onClick={() => handleSubscribe(course)}>
                                {t(locale, "courses.subscribe")}
                              </Button>
                            )}
                          </CardFooter>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                </div>
              );
            })}

            {courses.length === 0 && !loading && (
              <div className="text-center py-16">
                <p className="text-muted">{t(locale, "courses.noCourses")}</p>
              </div>
            )}
          </div>
        </main>
        <Footer />

        <Modal isOpen={showPayment} onClose={() => { setShowPayment(false); setSelectedCourse(null); }} size="lg">
          {selectedCourse && (
            <PaymentModalContent
              course={selectedCourse}
              onClose={() => { setShowPayment(false); setSelectedCourse(null); }}
            />
          )}
        </Modal>
      </div>
    </AuthGuard>
  );
}

function PaymentModalContent({ course, onClose }: { course: Course; onClose: () => void }) {
  const locale = useLocale();
  const [step, setStep] = useState<"method" | "form">("method");
  const [method, setMethod] = useState<"VODAFONE_CASH" | "INSTAPAY" | null>(null);
  const [formData, setFormData] = useState({ fromPhone: "", fromName: "", amount: "" });
  const [receiptImage, setReceiptImage] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      toast.error(t(locale, "payments.allowedFormats"));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setReceiptImage(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!method || !formData.fromPhone || !formData.fromName || !formData.amount || !receiptImage) {
      toast.error("الرجاء إكمال جميع الحقول");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: course.id,
          method,
          fromPhone: formData.fromPhone,
          fromName: formData.fromName,
          amount: formData.amount,
          receiptImage,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "حدث خطأ");
        return;
      }

      toast.success(t(locale, "payments.paymentSubmitted"));
      onClose();
    } catch {
      toast.error(t(locale, "common.error"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-xl font-bold gradient-text">{locale === "ar" ? course.titleAr : course.title}</h3>
        <p className="text-muted text-sm mt-1">{parseFloat(course.price.toString()).toFixed(2)} EGP</p>
      </div>

      {step === "method" ? (
        <div className="space-y-3">
          <p className="font-medium">{t(locale, "payments.paymentMethod")}</p>
          <button
            onClick={() => { setMethod("VODAFONE_CASH"); setStep("form"); }}
            className="w-full p-4 rounded-2xl glass hover:bg-card-hover transition-all text-right flex items-center gap-3"
          >
            <span className="text-2xl">📱</span>
            <div>
              <p className="font-bold">{t(locale, "payments.vodafoneCash")}</p>
              <p className="text-sm text-muted">{t(locale, "payments.vodafoneNumber")}</p>
            </div>
          </button>
          <button
            onClick={() => { setMethod("INSTAPAY"); setStep("form"); }}
            className="w-full p-4 rounded-2xl glass hover:bg-card-hover transition-all text-right flex items-center gap-3"
          >
            <span className="text-2xl">💳</span>
            <div>
              <p className="font-bold">{t(locale, "payments.instapay")}</p>
              <p className="text-sm text-muted">{t(locale, "payments.instapayNumber")}</p>
            </div>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 text-center">
            <p className="text-sm text-muted mb-1">
              {method === "VODAFONE_CASH" ? t(locale, "payments.vodafoneCash") : t(locale, "payments.instapay")}
            </p>
            <p className="text-lg font-bold text-primary">01098241775</p>
            <p className="text-sm font-bold mt-1">
              {t(locale, "payments.amount")}: {parseFloat(course.price.toString()).toFixed(2)} EGP
            </p>
          </div>

          <input
            type="text"
            placeholder={t(locale, "payments.fromPhone")}
            value={formData.fromPhone}
            onChange={(e) => setFormData({ ...formData, fromPhone: e.target.value })}
            className="w-full px-4 py-3 rounded-2xl bg-card border border-border text-foreground placeholder:text-muted focus:outline-none focus:border-primary"
            dir="ltr"
          />
          <input
            type="text"
            placeholder={t(locale, "payments.fromName")}
            value={formData.fromName}
            onChange={(e) => setFormData({ ...formData, fromName: e.target.value })}
            className="w-full px-4 py-3 rounded-2xl bg-card border border-border text-foreground placeholder:text-muted focus:outline-none focus:border-primary"
          />
          <input
            type="text"
            placeholder={t(locale, "payments.amount")}
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            className="w-full px-4 py-3 rounded-2xl bg-card border border-border text-foreground placeholder:text-muted focus:outline-none focus:border-primary"
            dir="ltr"
          />

          <div>
            <label className="block text-sm font-medium mb-2">{t(locale, "payments.receiptImage")}</label>
            {receiptImage ? (
              <div className="relative">
                <img src={receiptImage} alt="Receipt" className="w-full h-40 object-cover rounded-2xl" />
                <button
                  onClick={() => setReceiptImage("")}
                  className="absolute top-2 right-2 p-1 rounded-lg bg-error text-white text-xs"
                >
                  ✕
                </button>
              </div>
            ) : (
              <label className="block w-full h-32 rounded-2xl glass border-2 border-dashed border-border hover:border-primary cursor-pointer transition-all flex flex-col items-center justify-center gap-2">
                <span className="text-2xl">📎</span>
                <span className="text-sm text-muted">{t(locale, "payments.uploadReceipt")}</span>
                <span className="text-xs text-muted">{t(locale, "payments.allowedFormats")}</span>
                <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleImageUpload} />
              </label>
            )}
          </div>

          <div className="flex gap-3">
            <Button variant="ghost" className="flex-1" onClick={() => setStep("method")}>
              {t(locale, "common.back")}
            </Button>
            <Button className="flex-1" loading={submitting} onClick={handleSubmit}>
              {t(locale, "payments.submitPayment")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
