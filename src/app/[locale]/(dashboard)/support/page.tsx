"use client";

import { motion } from "framer-motion";
import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/config";
import { AuthGuard } from "@/components/layout/AuthGuard";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { AnimatedBackground } from "@/components/ui/AnimatedBackground";

const supportChannels = [
  {
    name: "whatsapp",
    icon: "💬",
    url: "https://wa.me/201098241775",
    color: "from-green-500 to-green-600",
  },
  {
    name: "telegram",
    icon: "✈️",
    url: "https://t.me/+201098241775",
    color: "from-blue-500 to-blue-600",
  },
  {
    name: "facebook",
    icon: "📘",
    url: "https://www.facebook.com/d.hnawy",
    color: "from-blue-600 to-blue-800",
  },
  {
    name: "instagram",
    icon: "📷",
    url: "https://www.instagram.com/dr.henawy",
    color: "from-pink-500 to-purple-500",
  },
];

export default function SupportPage() {
  const locale = useLocale();

  return (
    <AuthGuard>
      <div className="min-h-screen flex flex-col">
        <AnimatedBackground />
        <Navbar />
        <main className="flex-1 pt-24 pb-8 relative z-10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 text-center">
              <h1 className="text-3xl font-bold gradient-text">{t(locale, "support.title")}</h1>
              <p className="text-muted mt-1">{t(locale, "support.subtitle")}</p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {supportChannels.map((channel, i) => (
                <motion.a
                  key={channel.name}
                  href={channel.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                  className="block"
                >
                  <Card glow className={`bg-gradient-to-r ${channel.color} text-white`}>
                    <CardContent className="flex items-center gap-4 py-6">
                      <span className="text-4xl">{channel.icon}</span>
                      <div>
                        <h3 className="text-xl font-bold">{t(locale, `support.${channel.name}` as any)}</h3>
                        <p className="text-sm opacity-80">@d.{channel.name === "whatsapp" ? "hnawy" : "henawy"}</p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.a>
              ))}
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </AuthGuard>
  );
}
