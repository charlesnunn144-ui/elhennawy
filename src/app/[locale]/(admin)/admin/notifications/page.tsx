"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/config";
import { AdminGuard } from "@/components/layout/AdminGuard";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { AnimatedBackground } from "@/components/ui/AnimatedBackground";

export default function AdminNotificationsPage() {
  const locale = useLocale();
  const [formData, setFormData] = useState({
    title: "", titleAr: "", message: "", messageAr: "",
    type: "GENERAL", targetGrade: "",
  });
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!formData.title || !formData.titleAr || !formData.message || !formData.messageAr) {
      toast.error("الرجاء إكمال جميع الحقول المطلوبة");
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/admin/notifications/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        toast.success("تم إرسال الإشعار");
        setFormData({ title: "", titleAr: "", message: "", messageAr: "", type: "GENERAL", targetGrade: "" });
      } else {
        const data = await res.json();
        toast.error(data.error || "حدث خطأ");
      }
    } catch {
      toast.error("حدث خطأ");
    } finally {
      setSending(false);
    }
  };

  const grades = [
    { value: "GRADE_3_PREPARATORY", label: "الصف الثالث الإعدادي" },
    { value: "GRADE_1_SECONDARY", label: "الصف الأول الثانوي" },
    { value: "GRADE_2_SECONDARY", label: "الصف الثاني الثانوي" },
    { value: "GRADE_3_SECONDARY", label: "الصف الثالث الثانوي" },
  ];

  const types = [
    { value: "GENERAL", label: "عام" },
    { value: "PLATFORM_UPDATE", label: "تحديث المنصة" },
    { value: "NEW_LESSON", label: "درس جديد" },
    { value: "NEW_EXAM", label: "امتحان جديد" },
  ];

  return (
    <AdminGuard>
      <div className="min-h-screen flex flex-col">
        <AnimatedBackground />
        <Navbar />
        <main className="flex-1 pt-24 pb-8 relative z-10">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <div className="mb-8">
              <h1 className="text-3xl font-bold gradient-text">{t(locale, "admin.notifications")}</h1>
            </div>

            <Card>
              <CardHeader>
                <h2 className="text-lg font-bold">{t(locale, "admin.sendNotification")}</h2>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  label="English Title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
                <Input
                  label="العنوان بالعربية"
                  value={formData.titleAr}
                  onChange={(e) => setFormData({ ...formData, titleAr: e.target.value })}
                />
                <div>
                  <label className="block text-sm font-medium mb-1.5">English Message</label>
                  <textarea
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl bg-card border border-border focus:outline-none focus:border-primary min-h-[100px]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">الرسالة بالعربية</label>
                  <textarea
                    value={formData.messageAr}
                    onChange={(e) => setFormData({ ...formData, messageAr: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl bg-card border border-border focus:outline-none focus:border-primary min-h-[100px]"
                  />
                </div>
                <Select
                  label="Type"
                  options={types}
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                />
                <Select
                  label="Target Grade (optional)"
                  options={grades}
                  value={formData.targetGrade}
                  onChange={(e) => setFormData({ ...formData, targetGrade: e.target.value })}
                  placeholder="All grades"
                />
                <Button className="w-full" onClick={handleSend} loading={sending}>
                  {t(locale, "admin.sendNotification")}
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
        <Footer />
      </div>
    </AdminGuard>
  );
}
