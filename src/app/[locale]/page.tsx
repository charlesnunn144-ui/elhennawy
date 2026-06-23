"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/config";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { AnimatedBackground } from "@/components/ui/AnimatedBackground";

export default function HomePage() {
  const locale = useLocale();
  const { data: session } = useSession();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setMounted(true);
    }
  }, []);

  useEffect(() => {
    if (session) {
      router.push(`/${locale}/dashboard`);
    }
  }, [session, router, locale]);

  if (!mounted || session) return null;

  return (
    <div className="min-h-screen flex flex-col">
      <AnimatedBackground />
      <Navbar />
      <main className="flex-1 relative z-10 flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="inline-block px-4 py-2 rounded-xl glass text-sm font-medium text-primary mb-6"
              >
                {t(locale, "app.tagline")}
              </motion.div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
                <span className="gradient-text">{t(locale, "app.name")}</span>
                <br />
                {t(locale, "app.description")}
              </h1>
              <p className="text-lg text-muted mb-8 max-w-lg">
                {t(locale, "app.tagline")}
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href={`/${locale}/register`}>
                  <Button size="lg" className="text-lg px-8">
                    {t(locale, "auth.registerButton")}
                  </Button>
                </Link>
                <Link href={`/${locale}/login`}>
                  <Button size="lg" variant="outline" className="text-lg px-8">
                    {t(locale, "auth.loginButton")}
                  </Button>
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="hidden lg:flex items-center justify-center"
            >
              <div className="relative">
                <motion.div
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="w-96 h-96 rounded-full bg-gradient-to-r from-primary/20 via-secondary/20 to-accent/20"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <motion.div
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 3, repeat: Infinity }}
                      className="text-8xl mb-4"
                    >
                      🧪
                    </motion.div>
                    <p className="text-2xl font-bold gradient-text">{t(locale, "app.name")}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
