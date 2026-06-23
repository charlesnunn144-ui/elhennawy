import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { generateStudyPlan } from "@/lib/ai";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const result = await generateStudyPlan({
      ...body,
      userId: session.user.id,
    });

    return NextResponse.json({ data: result });
  } catch (error) {
    console.error("Study plan error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
