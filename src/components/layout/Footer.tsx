"use client";

import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/config";

export function Footer() {
  const locale = useLocale();

  return (
    <footer className="glass border-t border-border mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-sm font-bold">
              ح
            </div>
            <span className="text-sm text-muted">
              &copy; {new Date().getFullYear()} {t(locale, "app.name")}. {t(locale, "footer.rights")}
            </span>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted">
            <a
              href="https://wa.me/201098241775"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary transition-colors"
            >
              WhatsApp
            </a>
            <a
              href="https://t.me/+201098241775"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary transition-colors"
            >
              Telegram
            </a>
            <span className="text-xs opacity-50">{t(locale, "footer.madeWith")}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
