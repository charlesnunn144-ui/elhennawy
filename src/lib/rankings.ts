import { prisma } from "@/lib/db";

export async function updateRankings(grade: string) {
  const users = await prisma.user.findMany({
    where: { grade: grade as any, role: "STUDENT", status: "ACTIVE" },
    include: {
      examResults: true,
      ranking: true,
      subscriptions: true,
    },
  });

  const rankings = users.map((user) => {
    const examResults = user.examResults || [];
    const totalExams = examResults.length;
    const totalScore = examResults.reduce((sum, r) => sum + r.score, 0);
    const totalPossible = examResults.reduce((sum, r) => sum + r.total, 0);
    const examsScore = totalPossible > 0 ? (totalScore / totalPossible) * 100 : 0;

    const interactionScore = Math.min(totalExams * 10, 100);
    const subscriptions = (user as any).subscriptions || [];
    const commitmentScore = Math.min(
      subscriptions.filter((s: any) => s.isActive).length * 20 || 0,
      100
    );

    const total =
      examsScore * 0.5 + interactionScore * 0.2 + commitmentScore * 0.3;

    return {
      userId: user.id,
      grade: user.grade,
      totalScore: Math.round(total * 100) / 100,
      examsScore: Math.round(examsScore * 100) / 100,
      interactionScore: Math.round(interactionScore * 100) / 100,
      achievementScore: 0,
      commitmentScore: Math.round(commitmentScore * 100) / 100,
    };
  });

  rankings.sort((a, b) => b.totalScore - a.totalScore);

  for (let i = 0; i < rankings.length; i++) {
    const r = rankings[i];
    await prisma.ranking.upsert({
      where: { userId: r.userId },
      update: {
        totalScore: r.totalScore,
        examsScore: r.examsScore,
        interactionScore: r.interactionScore,
        achievementScore: r.achievementScore,
        commitmentScore: r.commitmentScore,
        rank: i + 1,
        grade: r.grade as any,
        lastUpdated: new Date(),
      },
      create: {
        userId: r.userId,
        totalScore: r.totalScore,
        examsScore: r.examsScore,
        interactionScore: r.interactionScore,
        achievementScore: r.achievementScore,
        commitmentScore: r.commitmentScore,
        rank: i + 1,
        grade: r.grade as any,
      },
    });
  }
}

export async function getRankings(grade: string, limit: number = 50) {
  return prisma.ranking.findMany({
    where: { grade: grade as any },
    orderBy: { rank: "asc" },
    take: limit,
    include: {
      user: {
        select: { id: true, name: true, image: true },
      },
    },
  });
}

export async function getUserRank(userId: string) {
  return prisma.ranking.findUnique({
    where: { userId },
  });
}
