"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/config";
import { AdminGuard } from "@/components/layout/AdminGuard";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { LoadingPage } from "@/components/ui/Loading";
import { AnimatedBackground } from "@/components/ui/AnimatedBackground";
import type { Course } from "@/types";

export default function AdminCoursesPage() {
  const locale = useLocale();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [formData, setFormData] = useState({
    title: "", titleAr: "", description: "", descriptionAr: "",
    grade: "GRADE_3_SECONDARY", courseType: "ARABIC", price: "0",
  });

  const fetchCourses = () => {
    fetch("/api/admin/courses")
      .then((r) => r.json())
      .then((data) => setCourses(data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCourses(); }, []);

  const handleAddCourse = async () => {
    try {
      const res = await fetch("/api/admin/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        toast.success("تم إضافة الكورس");
        setShowAdd(false);
        setFormData({ title: "", titleAr: "", description: "", descriptionAr: "", grade: "GRADE_3_SECONDARY", courseType: "ARABIC", price: "0" });
        fetchCourses();
      } else {
        const data = await res.json();
        toast.error(data.error || "حدث خطأ");
      }
    } catch {
      toast.error("حدث خطأ");
    }
  };

  if (loading) return <LoadingPage />;

  return (
    <AdminGuard>
      <div className="min-h-screen flex flex-col">
        <AnimatedBackground />
        <Navbar />
        <main className="flex-1 pt-24 pb-8 relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 flex items-center justify-between">
              <h1 className="text-3xl font-bold gradient-text">{t(locale, "admin.courses")}</h1>
              <Button onClick={() => setShowAdd(true)}>{t(locale, "admin.addCourse")}</Button>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {courses.map((course) => (
                <Card key={course.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <Badge variant="gradient">{course.courseType}</Badge>
                      <Badge variant={course.isActive ? "success" : "error"}>{course.isActive ? "نشط" : "غير نشط"}</Badge>
                    </div>
                    <h3 className="font-bold mt-2">{locale === "ar" ? course.titleAr : course.title}</h3>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted">{parseFloat(course.price.toString()).toFixed(2)} EGP</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </main>
        <Footer />

        <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} size="lg">
          <div className="space-y-4">
            <input type="text" placeholder="English Title" value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-3 rounded-2xl bg-card border border-border focus:outline-none focus:border-primary" />
            <input type="text" placeholder="العنوان بالعربية" value={formData.titleAr}
              onChange={(e) => setFormData({ ...formData, titleAr: e.target.value })}
              className="w-full px-4 py-3 rounded-2xl bg-card border border-border focus:outline-none focus:border-primary" />
            <textarea placeholder="English Description" value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-3 rounded-2xl bg-card border border-border focus:outline-none focus:border-primary min-h-[80px]" />
            <textarea placeholder="الوصف بالعربية" value={formData.descriptionAr}
              onChange={(e) => setFormData({ ...formData, descriptionAr: e.target.value })}
              className="w-full px-4 py-3 rounded-2xl bg-card border border-border focus:outline-none focus:border-primary min-h-[80px]" />
            <select value={formData.grade}
              onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
              className="w-full px-4 py-3 rounded-2xl bg-card border border-border focus:outline-none focus:border-primary">
              <option value="GRADE_3_PREPARATORY">الصف الثالث الإعدادي</option>
              <option value="GRADE_1_SECONDARY">الصف الأول الثانوي</option>
              <option value="GRADE_2_SECONDARY">الصف الثاني الثانوي</option>
              <option value="GRADE_3_SECONDARY">الصف الثالث الثانوي</option>
            </select>
            <select value={formData.courseType}
              onChange={(e) => setFormData({ ...formData, courseType: e.target.value })}
              className="w-full px-4 py-3 rounded-2xl bg-card border border-border focus:outline-none focus:border-primary">
              <option value="ARABIC">عربي</option>
              <option value="LANGUAGES">لغات</option>
            </select>
            <input type="number" placeholder="Price" value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              className="w-full px-4 py-3 rounded-2xl bg-card border border-border focus:outline-none focus:border-primary" />
            <Button className="w-full" onClick={handleAddCourse}>{t(locale, "admin.addCourse")}</Button>
          </div>
        </Modal>
      </div>
    </AdminGuard>
  );
}
