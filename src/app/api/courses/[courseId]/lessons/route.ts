import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: Request, { params }: { params: Promise<{ courseId: string }> }) {
  try {
    const { courseId } = await params;
    const lessons = await prisma.lesson.findMany({
      where: { courseId, isActive: true },
      orderBy: { order: "asc" },
    });
    return NextResponse.json({ data: lessons });
  } catch (error) {
    console.error("Lessons fetch error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
