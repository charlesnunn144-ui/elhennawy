import { NextResponse } from "next/server";
import { getRankings } from "@/lib/rankings";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const grade = searchParams.get("grade") || "GRADE_3_SECONDARY";
    const rankings = await getRankings(grade);
    return NextResponse.json({ data: rankings });
  } catch (error) {
    console.error("Rankings error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
