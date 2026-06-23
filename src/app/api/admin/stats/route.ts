import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const session = await auth();
    if ((session?.user as any)?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [totalUsers, totalPayments, pendingPayments, totalRevenue, activeSubscriptions, totalCourses] = await Promise.all([
      prisma.user.count({ where: { role: "STUDENT" } }),
      prisma.payment.count(),
      prisma.payment.count({ where: { status: "PENDING" } }),
      prisma.payment.aggregate({ where: { status: "APPROVED" }, _sum: { amount: true } }),
      prisma.subscription.count({ where: { isActive: true } }),
      prisma.course.count(),
    ]);

    return NextResponse.json({
      totalUsers,
      totalPayments,
      pendingPayments,
      totalRevenue: totalRevenue._sum.amount?.toNumber() || 0,
      activeSubscriptions,
      totalCourses,
      newUsersThisMonth: 0,
      revenueThisMonth: 0,
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
