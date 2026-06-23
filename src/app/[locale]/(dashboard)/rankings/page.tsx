"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/config";
import { AuthGuard } from "@/components/layout/AuthGuard";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent } from "@/components/ui/Card";
import { LoadingPage } from "@/components/ui/Loading";
import { AnimatedBackground } from "@/components/ui/AnimatedBackground";

interface RankingEntry {
  id: string;
  rank: number;
  totalScore: string;
  examsScore: string;
  interactionScore: string;
  commitmentScore: string;
  user: { id: string; name: string; image: string | null };
}

export default function RankingsPage() {
  const locale = useLocale();
  const [rankings, setRankings] = useState<RankingEntry[]>([]);
  const [selectedGrade, setSelectedGrade] = useState("GRADE_3_SECONDARY");
  const [loading, setLoading] = useState(true);
  const [userRank, setUserRank] = useState<any>(null);

  useEffect(() => {
    fetch(`/api/rankings?grade=${selectedGrade}`)
      .then((r) => r.json())
      .then((data) => {
        setRankings(data.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selectedGrade]);

  useEffect(() => {
    fetch("/api/rankings/me")
      .then((r) => r.json())
      .then((data) => setUserRank(data.data))
      .catch(() => {});
  }, []);

  const grades = [
    { value: "GRADE_3_PREPARATORY", label: t(locale, "grades.GRADE_3_PREPARATORY") },
    { value: "GRADE_1_SECONDARY", label: t(locale, "grades.GRADE_1_SECONDARY") },
    { value: "GRADE_2_SECONDARY", label: t(locale, "grades.GRADE_2_SECONDARY") },
    { value: "GRADE_3_SECONDARY", label: t(locale, "grades.GRADE_3_SECONDARY") },
  ];

  const getRankStyle = (rank: number) => {
    if (rank === 1) return "from-yellow-400 to-yellow-600 shadow-yellow-500/30";
    if (rank === 2) return "from-gray-300 to-gray-500 shadow-gray-400/30";
    if (rank === 3) return "from-orange-400 to-orange-600 shadow-orange-500/30";
    return "";
  };

  if (loading) return <LoadingPage />;

  return (
    <AuthGuard>
      <div className="min-h-screen flex flex-col">
        <AnimatedBackground />
        <Navbar />
        <main className="flex-1 pt-24 pb-8 relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
              <h1 className="text-3xl font-bold gradient-text">{t(locale, "rankings.title")}</h1>
              <p className="text-muted mt-1">{t(locale, "rankings.subtitle")}</p>
            </motion.div>

            {userRank && (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mb-6">
                <Card className="bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10 border-primary/20">
                  <CardContent className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted">{t(locale, "rankings.yourRank")}</p>
                      <p className="text-2xl font-bold">#{userRank.rank || "-"}</p>
                    </div>
                    <div className="text-left">
                      <p className="text-sm text-muted">{t(locale, "rankings.totalScore")}</p>
                      <p className="text-xl font-bold">{parseFloat(userRank.totalScore).toFixed(1)}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            <div className="flex flex-wrap gap-2 mb-6">
              {grades.map((g) => (
                <button
                  key={g.value}
                  onClick={() => setSelectedGrade(g.value)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    selectedGrade === g.value
                      ? "glass text-primary shadow-glass-sm"
                      : "text-muted hover:text-foreground hover:bg-card"
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>

            {rankings.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-4xl mb-4">🏆</p>
                <p className="text-muted">{t(locale, "rankings.noData")}</p>
              </div>
            ) : (
              <div className="space-y-2">
                {rankings.map((entry, i) => (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                  >
                    <Card className={`${entry.rank <= 3 ? `bg-gradient-to-r ${getRankStyle(entry.rank)} text-white` : ""}`}>
                      <CardContent className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg ${
                          entry.rank <= 3 ? "bg-white/20" : "glass"
                        }`}>
                          {entry.rank <= 3 ? ["🥇", "🥈", "🥉"][entry.rank - 1] : `#${entry.rank}`}
                        </div>
                        <div className="flex-1">
                          <p className="font-bold">{entry.user.name}</p>
                        </div>
                        <div className="hidden sm:flex items-center gap-6 text-sm">
                          <div className="text-center">
                            <p className="text-xs opacity-70">{t(locale, "rankings.examsScore")}</p>
                            <p className="font-bold">{parseFloat(entry.examsScore).toFixed(1)}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-xs opacity-70">{t(locale, "rankings.commitment")}</p>
                            <p className="font-bold">{parseFloat(entry.commitmentScore).toFixed(1)}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-xs opacity-70">{t(locale, "rankings.totalScore")}</p>
                            <p className="font-bold text-lg">{parseFloat(entry.totalScore).toFixed(1)}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </main>
        <Footer />
      </div>
    </AuthGuard>
  );
}
