import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { sendNotification } from "@/lib/notifications";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if ((session?.user as any)?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { title, titleAr, message, messageAr, type, targetGrade } = body;

    if (!title || !titleAr || !message || !messageAr) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const where = targetGrade
      ? { role: "STUDENT" as const, grade: targetGrade as any, status: "ACTIVE" as const }
      : { role: "STUDENT" as const, status: "ACTIVE" as const };

    const users = await prisma.user.findMany({ where, select: { id: true } });

    for (const user of users) {
      await sendNotification({
        userId: user.id,
        type: type || "GENERAL",
        title,
        titleAr,
        message,
        messageAr,
      });
    }

    return NextResponse.json({ success: true, sentTo: users.length });
  } catch (error) {
    console.error("Send notification error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
