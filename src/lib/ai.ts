import { prisma } from "@/lib/db";

const SYSTEM_PROMPTS = {
  CHEMISTRY: `أنت مساعد كيمياء متخصص في المناهج المصرية. يمكنك:
- شرح الدروس الكيميائية بطريقة مبسطة
- حل المسائل الكيميائية خطوة بخطوة
- شرح التجارب المعملية
- الإجابة عن أسئلة الكيمياء والعلوم
استخدم لغة عربية فصحى. كن دقيقاً علمياً.`,
  PLATFORM: `أنت مساعد منصة الحناوي للكيمياء. يمكنك:
- شرح طريقة الاشتراك في الكورسات
- شرح كيفية استخدام المنصة
- الإجابة عن الأسئلة العامة حول المنصة
يجب ألا تكشف عن:
- البيانات الحساسة
- بيانات المستخدمين
- إعدادات النظام
كن مفيداً ومحترماً.`,
};

export async function generateAIResponse(
  assistantType: "CHEMISTRY" | "PLATFORM",
  query: string,
  userId: string
): Promise<string> {
  const openaiKey = process.env.OPENAI_API_KEY;
  
  if (!openaiKey || openaiKey === "your-openai-api-key") {
    return getMockResponse(assistantType, query);
  }

  try {
    const response = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: SYSTEM_PROMPTS[assistantType] },
            { role: "user", content: query },
          ],
          max_tokens: 2000,
          temperature: 0.7,
        }),
      }
    );

    const data = await response.json();
    const aiResponse = data.choices?.[0]?.message?.content || "عذراً، حدث خطأ في المعالجة";

    await prisma.aiUsage.create({
      data: {
        userId,
        assistantType,
        query,
        response: aiResponse,
        tokensUsed: data.usage?.total_tokens || 0,
      },
    });

    return aiResponse;
  } catch {
    return getMockResponse(assistantType, query);
  }
}

function getMockResponse(
  assistantType: "CHEMISTRY" | "PLATFORM",
  query: string
): string {
  if (assistantType === "CHEMISTRY") {
    return `شكراً لسؤالك عن: "${query}"

هذا شرح مبسط للموضوع:

أولاً: المفاهيم الأساسية
- هذا الموضوع يتعلق بأساسيات الكيمياء في المنهج المصري
- يمكن فهمه من خلال تطبيق القوانين والمعادلات الكيميائية

ثانياً: الخطوات العملية
1. حدد المعطيات في المسألة
2. طبق القانون المناسب
3. تحقق من الوحدات
4. اكتب الإجابة النهائية

ثالثاً: نصائح إضافية
- راجع الدرس في المنصة لمزيد من التفاصيل
- حل التمارين المرفقة مع كل درس
- استخدم الجدول الدوري للمساعدة

هل تريد شرح نقطة معينة بمزيد من التفصيل؟`;
  }

  return `مرحباً بك في منصة الحناوي للكيمياء! 🌟

بخصوص استفسارك عن: "${query}"

يمكنك:
1. تصفح الكورسات المتاحة من لوحة التحكم
2. الاشتراك في الكورس الذي تريده
3. متابعة الدروس والاختبارات
4. التواصل مع الدعم الفني عبر واتساب

للاستفسار عن الاشتراك:
- اختر الكورس المناسب لصفك الدراسي
- اضغط على "اشترك في الكورس"
- اختر وسيلة الدفع (فودافون كاش أو إنستاباي)
- أرسل بيانات الدفع للمراجعة

بعد قبول الطلب، سيتم فتح الكورس لك تلقائياً.

هل لديك أي استفسار آخر؟`;
}

export async function generateStudyPlan(params: {
  grade: string;
  studyHoursPerDay: number;
  studentLevel: string;
  examDate?: string;
  userId: string;
}) {
  const openaiKey = process.env.OPENAI_API_KEY;

  const planData = {
    dailySchedule: generateDailySchedule(params),
    weeklyGoals: generateWeeklyGoals(params),
    recommendations: generateRecommendations(params),
  };

  await prisma.studyPlan.create({
    data: {
      userId: params.userId,
      title: `خطة المذاكرة - ${params.grade}`,
      grade: params.grade as any,
      studyHoursPerDay: params.studyHoursPerDay,
      studentLevel: params.studentLevel,
      examDate: params.examDate ? new Date(params.examDate) : null,
      startDate: new Date(),
      planData: planData as any,
    },
  });

  return planData;
}

function generateDailySchedule(params: any) {
  const hours = params.studyHoursPerDay;
  const sessions = [];
  const sessionLength = Math.min(2, hours);
  const numSessions = Math.floor(hours / sessionLength);

  for (let i = 0; i < numSessions; i++) {
    const startHour = 9 + i * (sessionLength + 1);
    sessions.push({
      session: i + 1,
      startTime: `${startHour}:00`,
      endTime: `${startHour + sessionLength}:00`,
      duration: `${sessionLength} ساعات`,
      breakTime: i < numSessions - 1 ? "10 دقائق" : null,
    });
  }

  return {
    totalHours: hours,
    sessions,
    tips: [
      "ابدأ بالمواد الأصعب أولاً",
      "خذ استراحة قصيرة بين كل حصة",
      "راجع ما ذاكرته قبل النوم",
    ],
  };
}

function generateWeeklyGoals(params: any) {
  return {
    week1: "أساسيات المنهج والمفاهيم الرئيسية",
    week2: "الوحدات الأولى والثانية",
    week3: "الوحدات الثالثة والرابعة",
    week4: "مراجعة وحل تمارين شاملة",
  };
}

function generateRecommendations(params: any) {
  const recommendations = [];
  if (params.studentLevel === "beginner") {
    recommendations.push("ركز على فهم الأساسيات قبل التقدم للمواضيع المعقدة");
    recommendations.push("استخدم الخرائط الذهنية لتنظيم المعلومات");
  } else if (params.studentLevel === "intermediate") {
    recommendations.push("حل أكبر عدد ممكن من التمارين والاختبارات");
    recommendations.push("ركز على المواضيع التي تجدها صعبة");
  } else {
    recommendations.push("تحدى نفسك بمسائل متقدمة ومسابقات");
    recommendations.push("ساعد زملاءك في فهم المواد");
  }
  return recommendations;
}

export async function analyzePerformance(userId: string, grade: string) {
  const examResults = await prisma.examResult.findMany({
    where: { userId },
    include: { exam: true },
    orderBy: { createdAt: "desc" },
  });

  const totalExams = examResults.length;
  if (totalExams === 0) {
    return {
      message: "لم يتم إجراء أي اختبارات بعد. ابدأ بحل الاختبارات لتحليل أدائك.",
    };
  }

  const totalScore = examResults.reduce((sum, r) => sum + r.score, 0);
  const totalPossible = examResults.reduce((sum, r) => sum + r.total, 0);
  const overallPercentage = totalPossible > 0 ? (totalScore / totalPossible) * 100 : 0;

  const recentResults = examResults.slice(0, 5);
  const recentScores = recentResults.map(
    (r) => (r.score / r.total) * 100
  );
  const avgRecent = recentScores.length > 0 
    ? recentScores.reduce((a, b) => a + b, 0) / recentScores.length 
    : 0;

  const olderResults = examResults.slice(-5, -2);
  const olderScores = olderResults.map(
    (r) => (r.score / r.total) * 100
  );
  const avgOlder = olderScores.length > 0 
    ? olderScores.reduce((a, b) => a + b, 0) / olderScores.length 
    : avgRecent;

  const improvementRate = avgRecent - avgOlder;

  const analysis = {
    overallPercentage: Math.round(overallPercentage * 100) / 100,
    totalExams,
    averageScore: Math.round(avgRecent * 100) / 100,
    improvementRate: Math.round(improvementRate * 100) / 100,
    strengths: overallPercentage >= 70 ? ["أداء عام جيد", "فهم جيد للمنهج"] : [],
    weaknesses: overallPercentage < 70 ? ["تحتاج لمزيد من المراجعة", "حل المزيد من التمارين"] : [],
    recommendations: [
      overallPercentage < 50 && "راجع الدروس الأساسية أولاً",
      overallPercentage >= 50 && overallPercentage < 70 && "حل اختبارات إضافية",
      overallPercentage >= 70 && "استمر في أدائك الممتاز، حاول تحسين النقاط البسيطة",
    ].filter(Boolean) as string[],
  };

  await prisma.performanceAnalysis.create({
    data: {
      userId,
      grade: grade as any,
      strengths: analysis.strengths as any,
      weaknesses: analysis.weaknesses as any,
      improvementRate: improvementRate,
      declineRate: improvementRate < 0 ? Math.abs(improvementRate) : 0,
      recommendations: analysis.recommendations as any,
    },
  });

  return analysis;
}
