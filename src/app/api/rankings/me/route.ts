import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getUserRank } from "@/lib/rankings";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rank = await getUserRank(session.user.id);
    return NextResponse.json({ data: rank });
  } catch (error) {
    console.error("User rank error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
