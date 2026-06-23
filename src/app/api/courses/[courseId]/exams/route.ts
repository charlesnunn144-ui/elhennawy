import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: Request, { params }: { params: Promise<{ courseId: string }> }) {
  try {
    const { courseId } = await params;
    const exams = await prisma.exam.findMany({
      where: { courseId, isActive: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ data: exams });
  } catch (error) {
    console.error("Exams fetch error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
