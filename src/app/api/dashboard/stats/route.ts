import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    const [
      totalCourses,
      activeSubscriptions,
      completedExams,
      ranking,
      unreadNotifications,
    ] = await Promise.all([
      prisma.course.count({ where: { isActive: true } }),
      prisma.subscription.count({ where: { userId, isActive: true } }),
      prisma.examResult.count({ where: { userId } }),
      prisma.ranking.findUnique({ where: { userId }, select: { rank: true } }),
      prisma.notification.count({ where: { userId, isRead: false } }),
    ]);

    return NextResponse.json({
      totalCourses,
      activeSubscriptions,
      completedExams,
      ranking: ranking?.rank || null,
      upcomingExams: 0,
      unreadNotifications,
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
