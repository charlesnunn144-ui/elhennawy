"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/config";
import { registerSchema, type RegisterFormData } from "@/lib/validations";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { AnimatedBackground } from "@/components/ui/AnimatedBackground";

const gradeLabels: Record<string, { ar: string; en: string }> = {
  GRADE_3_PREPARATORY: { ar: "الصف الثالث الإعدادي", en: "3rd Preparatory" },
  GRADE_1_SECONDARY: { ar: "الصف الأول الثانوي", en: "1st Secondary" },
  GRADE_2_SECONDARY: { ar: "الصف الثاني الثانوي", en: "2nd Secondary" },
  GRADE_3_SECONDARY: { ar: "الصف الثالث الثانوي", en: "3rd Secondary" },
};

const courseTypeLabels: Record<string, { ar: string; en: string }> = {
  ARABIC: { ar: "عربي", en: "Arabic" },
  LANGUAGES: { ar: "لغات", en: "Languages" },
};

export default function RegisterPage() {
  const locale = useLocale();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const grades = Object.entries(gradeLabels).map(([value, labels]) => ({
    value,
    label: labels[locale as "ar" | "en"] || labels.ar,
  }));
  const courseTypes = Object.entries(courseTypeLabels).map(([value, labels]) => ({
    value,
    label: labels[locale as "ar" | "en"] || labels.ar,
  }));

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok) {
        toast.error(result.error || "حدث خطأ");
        return;
      }

      toast.success(t(locale, "auth.accountCreated"));
      router.push(`/${locale}/login`);
    } catch {
      toast.error(t(locale, "common.error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      <AnimatedBackground />
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-md"
      >
        <div className="glass rounded-3xl p-8 shadow-glass-lg border border-border">
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
              className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-2xl font-bold"
            >
              ح
            </motion.div>
            <h1 className="text-2xl font-bold gradient-text">
              {t(locale, "auth.registerTitle")}
            </h1>
            <p className="text-muted text-sm mt-1">
              {t(locale, "auth.registerSubtitle")}
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label={t(locale, "auth.name")}
              placeholder="محمد أحمد علي"
              required
              error={errors.name?.message}
              {...register("name")}
            />

            <Input
              label={t(locale, "auth.phone")}
              placeholder="01012345678"
              required
              dir="ltr"
              error={errors.phone?.message}
              {...register("phone")}
            />

            <Input
              label={t(locale, "auth.parentPhone")}
              placeholder="01012345678"
              required
              dir="ltr"
              error={errors.parentPhone?.message}
              {...register("parentPhone")}
            />

            <Input
              label={t(locale, "auth.email")}
              placeholder="example@email.com"
              dir="ltr"
              error={errors.email?.message}
              {...register("email")}
            />

            <Input
              label={t(locale, "auth.password")}
              type="password"
              placeholder="********"
              required
              error={errors.password?.message}
              {...register("password")}
            />

            <Input
              label={t(locale, "auth.confirmPassword")}
              type="password"
              placeholder="********"
              required
              error={errors.confirmPassword?.message}
              {...register("confirmPassword")}
            />

            <Select
              label={t(locale, "auth.grade")}
              options={grades}
              placeholder="اختر الصف الدراسي"
              required
              error={errors.grade?.message}
              {...register("grade")}
            />

            <Select
              label={t(locale, "auth.courseType")}
              options={courseTypes}
              placeholder="اختر النوع"
              required
              error={errors.courseType?.message}
              {...register("courseType")}
            />

            <Button type="submit" className="w-full" size="lg" loading={loading}>
              {t(locale, "auth.registerButton")}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-muted">
              {t(locale, "auth.hasAccount")}{" "}
              <Link
                href={`/${locale}/login`}
                className="text-primary hover:text-primary-light font-medium transition-colors"
              >
                {t(locale, "auth.loginButton")}
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
