"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/config";
import { useTheme } from "./ThemeProvider";
import { usePathname } from "next/navigation";

export function Navbar() {
  const { data: session } = useSession();
  const locale = useLocale();
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isRtl = locale === "ar";
  const isAdmin = (session?.user as any)?.role === "ADMIN";

  const toggleLocale = () => {
    const newLocale = locale === "ar" ? "en" : "ar";
    window.location.href = pathname.replace(`/${locale}`, `/${newLocale}`);
  };

  const navLinks = [
    { href: `/${locale}/dashboard`, label: t(locale, "nav.dashboard") },
    { href: `/${locale}/courses`, label: t(locale, "nav.courses") },
    { href: `/${locale}/payments`, label: t(locale, "nav.payments") },
    { href: `/${locale}/ai`, label: t(locale, "nav.ai") },
    { href: `/${locale}/rankings`, label: t(locale, "nav.rankings") },
  ];

  const themes = ["light", "dark", "system", "mood"] as const;
  const themeIcons: Record<string, string> = {
    light: "☀️",
    dark: "🌙",
    system: "💻",
    mood: "🎨",
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ${
        scrolled
          ? "glass shadow-glass-sm"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link href={`/${locale}`} className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-lg">
              ح
            </div>
            <span className="text-xl font-bold gradient-text hidden sm:block">
              {t(locale, "app.name")}
            </span>
          </Link>

          {session && (
            <div className="hidden md:flex items-center gap-1">
              {navLinks.slice(0, isAdmin ? 6 : 4).map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 hover:bg-card ${
                    pathname === link.href
                      ? "text-primary bg-primary/10"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {isAdmin && (
                <Link
                  href={`/${locale}/admin`}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
                    pathname.includes("/admin")
                      ? "text-secondary bg-secondary/10"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  {t(locale, "nav.admin")}
                </Link>
              )}
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              onClick={toggleLocale}
              className="px-3 py-1.5 rounded-xl text-sm font-medium glass hover:bg-card-hover transition-all"
            >
              {locale === "ar" ? "EN" : "AR"}
            </button>

            {themes.map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                className={`p-2 rounded-xl transition-all ${
                  theme === t ? "bg-primary/20 text-primary" : "text-muted hover:text-foreground"
                }`}
                title={t.charAt(0).toUpperCase() + t.slice(1)}
              >
                <span className="text-sm">{themeIcons[t]}</span>
              </button>
            ))}

            {session ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 p-2 rounded-xl glass hover:bg-card-hover transition-all"
                >
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-sm font-bold">
                    {session.user?.name?.charAt(0) || "U"}
                  </div>
                </button>
                <AnimatePresence>
                  {showUserMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className={`absolute ${isRtl ? "left-0" : "right-0"} top-full mt-2 w-64 glass rounded-2xl p-2 shadow-glass-lg border border-border`}
                    >
                      <div className="px-3 py-2 border-b border-border">
                        <p className="font-medium text-sm truncate">{session.user?.name}</p>
                        <p className="text-xs text-muted truncate">{session.user?.email || (session.user as any)?.phone}</p>
                      </div>
                      <Link
                        href={`/${locale}/dashboard`}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-card-hover text-sm transition-colors"
                        onClick={() => setShowUserMenu(false)}
                      >
                        {t(locale, "nav.dashboard")}
                      </Link>
                      <Link
                        href={`/${locale}/notifications`}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-card-hover text-sm transition-colors"
                        onClick={() => setShowUserMenu(false)}
                      >
                        {t(locale, "nav.notifications")}
                      </Link>
                      <Link
                        href={`/${locale}/support`}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-card-hover text-sm transition-colors"
                        onClick={() => setShowUserMenu(false)}
                      >
                        {t(locale, "nav.support")}
                      </Link>
                      <div className="border-t border-border mt-1 pt-1">
                        <button
                          onClick={() => signOut({ callbackUrl: `/${locale}` })}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-error/10 text-error text-sm transition-colors w-full text-right"
                        >
                          {t(locale, "nav.logout")}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href={`/${locale}/login`}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-muted hover:text-foreground transition-colors"
                >
                  {t(locale, "nav.login")}
                </Link>
                <Link
                  href={`/${locale}/register`}
                  className="px-4 py-2 rounded-xl text-sm font-medium bg-primary text-white hover:bg-primary-dark transition-colors shadow-lg shadow-primary/25"
                >
                  {t(locale, "nav.register")}
                </Link>
              </div>
            )}

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 rounded-xl glass hover:bg-card-hover"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {mobileOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && session && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass border-t border-border"
          >
            <div className="px-4 py-3 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`block px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                    pathname === link.href
                      ? "text-primary bg-primary/10"
                      : "text-muted hover:text-foreground hover:bg-card"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {isAdmin && (
                <Link
                  href={`/${locale}/admin`}
                  onClick={() => setMobileOpen(false)}
                  className={`block px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                    pathname.includes("/admin")
                      ? "text-secondary bg-secondary/10"
                      : "text-muted hover:text-foreground hover:bg-card"
                  }`}
                >
                  {t(locale, "nav.admin")}
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
