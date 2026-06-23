"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/config";
import { AuthGuard } from "@/components/layout/AuthGuard";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { LoadingPage } from "@/components/ui/Loading";
import { AnimatedBackground } from "@/components/ui/AnimatedBackground";
import type { Course, Lesson, Exam } from "@/types";

export default function CourseDetailPage() {
  const locale = useLocale();
  const params = useParams();
  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params.courseId) return;
    Promise.all([
      fetch(`/api/courses/${params.courseId}`).then((r) => r.json()),
      fetch(`/api/courses/${params.courseId}/lessons`).then((r) => r.json()),
      fetch(`/api/courses/${params.courseId}/exams`).then((r) => r.json()),
    ])
      .then(([courseData, lessonsData, examsData]) => {
        setCourse(courseData.data);
        setLessons(lessonsData.data || []);
        setExams(examsData.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [params.courseId]);

  if (loading) return <LoadingPage />;
  if (!course) return <div>{t(locale, "common.error")}</div>;

  return (
    <AuthGuard>
      <div className="min-h-screen flex flex-col">
        <AnimatedBackground />
        <Navbar />
        <main className="flex-1 pt-24 pb-8 relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-3xl">
                  🧪
                </div>
                <div>
                  <h1 className="text-3xl font-bold">{locale === "ar" ? course.titleAr : course.title}</h1>
                  <p className="text-muted">{locale === "ar" ? course.descriptionAr : course.description}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  <Card>
                    <CardHeader>
                      <h2 className="text-xl font-bold">{t(locale, "courses.lessons")}</h2>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {lessons.map((lesson, i) => (
                        <div key={lesson.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-card-hover transition-colors">
                          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                            {i + 1}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">{locale === "ar" ? lesson.titleAr : lesson.title}</p>
                          </div>
                          {lesson.videoUrl && <span className="text-sm text-muted">🎬</span>}
                        </div>
                      ))}
                      {lessons.length === 0 && (
                        <p className="text-muted text-center py-8">{t(locale, "common.noData")}</p>
                      )}
                    </CardContent>
                  </Card>
                </div>

                <div className="space-y-6">
                  <Card>
                    <CardHeader>
                      <h2 className="text-xl font-bold">{t(locale, "courses.exams")}</h2>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {exams.map((exam) => (
                        <div key={exam.id} className="p-3 rounded-xl hover:bg-card-hover transition-colors">
                          <p className="font-medium">{locale === "ar" ? exam.titleAr : exam.title}</p>
                          <div className="flex items-center gap-2 mt-1 text-xs text-muted">
                            <Badge variant="info">{exam.examType}</Badge>
                            <span>{exam.duration} دقيقة</span>
                            <span>{exam.totalMarks} درجة</span>
                          </div>
                        </div>
                      ))}
                      {exams.length === 0 && (
                        <p className="text-muted text-center py-8">{t(locale, "common.noData")}</p>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </div>
            </motion.div>
          </div>
        </main>
        <Footer />
      </div>
    </AuthGuard>
  );
}
