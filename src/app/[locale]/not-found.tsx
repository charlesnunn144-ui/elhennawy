"use client";

import Link from "next/link";
import { useLocale } from "@/i18n/client";
import { Button } from "@/components/ui/Button";
import { AnimatedBackground } from "@/components/ui/AnimatedBackground";

export default function NotFound() {
  const locale = useLocale();

  return (
    <div className="min-h-screen flex items-center justify-center relative">
      <AnimatedBackground />
      <div className="text-center relative z-10">
        <h1 className="text-8xl font-bold gradient-text mb-4">404</h1>
        <p className="text-xl text-muted mb-8">الصفحة غير موجودة</p>
        <Link href={`/${locale}`}>
          <Button>العودة للرئيسية</Button>
        </Link>
      </div>
    </div>
  );
}
