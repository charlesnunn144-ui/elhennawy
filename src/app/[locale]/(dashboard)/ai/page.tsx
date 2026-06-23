"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocale } from "@/i18n/client";
import { t } from "@/i18n/config";
import { AuthGuard } from "@/components/layout/AuthGuard";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { LoadingSpinner } from "@/components/ui/Loading";
import { Badge } from "@/components/ui/Badge";
import { AnimatedBackground } from "@/components/ui/AnimatedBackground";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function AIPage() {
  const locale = useLocale();
  const [activeTab, setActiveTab] = useState<"chat" | "planner" | "analyzer">("chat");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [assistantType, setAssistantType] = useState<"CHEMISTRY" | "PLATFORM">("CHEMISTRY");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Study planner
  const [plannerForm, setPlannerForm] = useState({ grade: "", studyHours: 2, studentLevel: "beginner", examDate: "" });
  const [planResult, setPlanResult] = useState<any>(null);
  const [plannerLoading, setPlannerLoading] = useState(false);

  // Analyzer
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [analyzerLoading, setAnalyzerLoading] = useState(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assistantType, query: input }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: "assistant", content: data.response || data.error }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "حدث خطأ في الاتصال" }]);
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePlan = async () => {
    setPlannerLoading(true);
    try {
      const res = await fetch("/api/ai/study-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade: plannerForm.grade,
          studyHoursPerDay: plannerForm.studyHours,
          studentLevel: plannerForm.studentLevel,
          examDate: plannerForm.examDate || undefined,
        }),
      });
      const data = await res.json();
      setPlanResult(data.data || data);
    } catch {
      // Ignore
    } finally {
      setPlannerLoading(false);
    }
  };

  const handleAnalyze = async () => {
    setAnalyzerLoading(true);
    try {
      const res = await fetch("/api/ai/analyze", { method: "POST" });
      const data = await res.json();
      setAnalysisResult(data);
    } catch {
      // Ignore
    } finally {
      setAnalyzerLoading(false);
    }
  };

  const tabs = [
    { id: "chat", label: t(locale, "ai.chemistryAssistant"), icon: "🧪" },
    { id: "planner", label: t(locale, "ai.studyPlanner"), icon: "📋" },
    { id: "analyzer", label: t(locale, "ai.performanceAnalyzer"), icon: "📊" },
  ];

  const grades = [
    { value: "GRADE_3_PREPARATORY", label: "الصف الثالث الإعدادي" },
    { value: "GRADE_1_SECONDARY", label: "الصف الأول الثانوي" },
    { value: "GRADE_2_SECONDARY", label: "الصف الثاني الثانوي" },
    { value: "GRADE_3_SECONDARY", label: "الصف الثالث الثانوي" },
  ];

  const levels = [
    { value: "beginner", label: "مبتدئ" },
    { value: "intermediate", label: "متوسط" },
    { value: "advanced", label: "متقدم" },
  ];

  return (
    <AuthGuard>
      <div className="min-h-screen flex flex-col">
        <AnimatedBackground />
        <Navbar />
        <main className="flex-1 pt-24 pb-8 relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
              <h1 className="text-3xl font-bold gradient-text">{t(locale, "ai.title")}</h1>
            </motion.div>

            <div className="flex flex-wrap gap-2 mb-6">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    activeTab === tab.id
                      ? "glass text-primary shadow-glass-sm border-primary/20"
                      : "text-muted hover:text-foreground hover:bg-card"
                  }`}
                >
                  {tab.icon} {tab.label}
                </button>
              ))}
            </div>

            {activeTab === "chat" && (
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="lg:col-span-1 space-y-2">
                  <button
                    onClick={() => setAssistantType("CHEMISTRY")}
                    className={`w-full p-4 rounded-2xl text-right transition-all ${
                      assistantType === "CHEMISTRY" ? "glass border-primary/30" : "glass hover:bg-card-hover opacity-60"
                    }`}
                  >
                    <p className="text-lg">🧪</p>
                    <p className="font-bold text-sm">{t(locale, "ai.chemistryAssistant")}</p>
                    <p className="text-xs text-muted">{t(locale, "ai.chemistryAssistantDesc")}</p>
                  </button>
                  <button
                    onClick={() => setAssistantType("PLATFORM")}
                    className={`w-full p-4 rounded-2xl text-right transition-all ${
                      assistantType === "PLATFORM" ? "glass border-primary/30" : "glass hover:bg-card-hover opacity-60"
                    }`}
                  >
                    <p className="text-lg">🤖</p>
                    <p className="font-bold text-sm">{t(locale, "ai.platformAssistant")}</p>
                    <p className="text-xs text-muted">{t(locale, "ai.platformAssistantDesc")}</p>
                  </button>
                </div>

                <div className="lg:col-span-3">
                  <Card className="h-[600px] flex flex-col">
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                      {messages.length === 0 && (
                        <div className="text-center text-muted py-16">
                          <p className="text-4xl mb-4">{assistantType === "CHEMISTRY" ? "🧪" : "🤖"}</p>
                          <p>{t(locale, "ai.askQuestion")}</p>
                        </div>
                      )}
                      <AnimatePresence>
                        {messages.map((msg, i) => (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`flex ${msg.role === "user" ? "justify-start" : "justify-end"}`}
                          >
                            <div
                              className={`max-w-[80%] p-4 rounded-2xl ${
                                msg.role === "user"
                                  ? "bg-primary/10 border border-primary/20"
                                  : "glass"
                              }`}
                            >
                              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                      {loading && (
                        <div className="flex justify-end">
                          <div className="glass p-4 rounded-2xl">
                            <LoadingSpinner size="sm" />
                          </div>
                        </div>
                      )}
                      <div ref={messagesEndRef} />
                    </div>
                    <div className="p-4 border-t border-border flex gap-2">
                      <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), handleSend())}
                        placeholder={t(locale, "ai.askQuestion")}
                        className="flex-1 px-4 py-3 rounded-xl bg-card border border-border text-foreground placeholder:text-muted focus:outline-none focus:border-primary"
                      />
                      <Button onClick={handleSend} loading={loading}>
                        {t(locale, "ai.send")}
                      </Button>
                    </div>
                  </Card>
                </div>
              </div>
            )}

            {activeTab === "planner" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <h2 className="text-lg font-bold">{t(locale, "ai.studyPlannerDesc")}</h2>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Select
                      label={t(locale, "auth.grade")}
                      options={grades}
                      value={plannerForm.grade}
                      onChange={(e) => setPlannerForm({ ...plannerForm, grade: e.target.value })}
                    />
                    <Input
                      label={t(locale, "ai.studyHours")}
                      type="number"
                      min={1}
                      max={24}
                      value={plannerForm.studyHours}
                      onChange={(e) => setPlannerForm({ ...plannerForm, studyHours: parseInt(e.target.value) || 1 })}
                    />
                    <Select
                      label={t(locale, "ai.studentLevel")}
                      options={levels}
                      value={plannerForm.studentLevel}
                      onChange={(e) => setPlannerForm({ ...plannerForm, studentLevel: e.target.value })}
                    />
                    <Input
                      label={t(locale, "ai.examDate")}
                      type="date"
                      value={plannerForm.examDate}
                      onChange={(e) => setPlannerForm({ ...plannerForm, examDate: e.target.value })}
                    />
                    <Button className="w-full" onClick={handleGeneratePlan} loading={plannerLoading}>
                      {t(locale, "ai.generatePlan")}
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <h2 className="text-lg font-bold">{t(locale, "ai.yourPlan")}</h2>
                  </CardHeader>
                  <CardContent>
                    {planResult ? (
                      <div className="space-y-4">
                        {planResult.dailySchedule && (
                          <div>
                            <h3 className="font-bold mb-2">الجدول اليومي ({planResult.dailySchedule.totalHours} ساعات)</h3>
                            <div className="space-y-2">
                              {planResult.dailySchedule.sessions?.map((s: any, i: number) => (
                                <div key={i} className="p-3 rounded-xl glass">
                                  <p className="font-medium">الحصة {s.session}: {s.startTime} - {s.endTime}</p>
                                  {s.breakTime && <p className="text-xs text-muted">استراحة: {s.breakTime}</p>}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        {planResult.recommendations && (
                          <div>
                            <h3 className="font-bold mb-2">التوصيات</h3>
                            <ul className="space-y-1">
                              {(planResult.recommendations as string[]).map((r, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm">
                                  <span className="text-primary mt-1">•</span>
                                  {r}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-muted text-center py-8">{t(locale, "common.noData")}</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}

            {activeTab === "analyzer" && (
              <div>
                <Card className="max-w-lg mx-auto">
                  <CardHeader>
                    <h2 className="text-lg font-bold">{t(locale, "ai.performanceAnalyzerDesc")}</h2>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Button className="w-full" onClick={handleAnalyze} loading={analyzerLoading}>
                      {t(locale, "ai.analyze")}
                    </Button>

                    {analysisResult && (
                      <div className="space-y-4 mt-4">
                        {analysisResult.overallPercentage !== undefined && (
                          <div className="p-4 rounded-2xl glass text-center">
                            <p className="text-sm text-muted">{t(locale, "ai.overallScore")}</p>
                            <p className="text-3xl font-bold gradient-text">{analysisResult.overallPercentage}%</p>
                          </div>
                        )}
                        {analysisResult.strengths?.length > 0 && (
                          <div>
                            <h3 className="font-bold mb-2 text-success">{t(locale, "ai.strengths")}</h3>
                            <ul className="space-y-1">
                              {(analysisResult.strengths as string[]).map((s, i) => (
                                <li key={i} className="text-sm flex items-center gap-2">
                                  <span>✅</span> {s}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {analysisResult.weaknesses?.length > 0 && (
                          <div>
                            <h3 className="font-bold mb-2 text-warning">{t(locale, "ai.weaknesses")}</h3>
                            <ul className="space-y-1">
                              {(analysisResult.weaknesses as string[]).map((w, i) => (
                                <li key={i} className="text-sm flex items-center gap-2">
                                  <span>⚠️</span> {w}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {analysisResult.recommendations?.length > 0 && (
                          <div>
                            <h3 className="font-bold mb-2 text-info">{t(locale, "ai.recommendations")}</h3>
                            <ul className="space-y-1">
                              {(analysisResult.recommendations as string[]).map((r, i) => (
                                <li key={i} className="text-sm flex items-center gap-2">
                                  <span>💡</span> {r}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </main>
        <Footer />
      </div>
    </AuthGuard>
  );
}
