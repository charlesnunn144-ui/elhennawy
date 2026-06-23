import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { uploadBase64Image } from "@/lib/upload";
import { paymentSchema } from "@/lib/validations";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payments = await prisma.payment.findMany({
      where: { userId: session.user.id },
      include: { course: { select: { title: true, titleAr: true } } },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ data: payments });
  } catch (error) {
    console.error("Payments fetch error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validation = paymentSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error.issues[0].message }, { status: 400 });
    }

    const { courseId, method, fromPhone, fromName, amount, receiptImage } = validation.data;

    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) {
      return NextResponse.json({ error: "الكورس غير موجود" }, { status: 404 });
    }

    const existingSub = await prisma.subscription.findFirst({
      where: { userId: session.user.id, courseId, isActive: true },
    });
    if (existingSub) {
      return NextResponse.json({ error: "أنت مشترك بالفعل في هذا الكورس" }, { status: 400 });
    }

    const existingPending = await prisma.payment.findFirst({
      where: { userId: session.user.id, courseId, status: "PENDING" },
    });
    if (existingPending) {
      return NextResponse.json({ error: "لديك طلب معلق لهذا الكورس بالفعل" }, { status: 400 });
    }

    const receiptPath = await uploadBase64Image(receiptImage, "receipts");

    const payment = await prisma.payment.create({
      data: {
        userId: session.user.id,
        courseId,
        amount: parseFloat(amount),
        method: method as any,
        fromPhone,
        fromName,
        receiptImage: receiptPath,
      },
    });

    return NextResponse.json({ data: payment, success: true }, { status: 201 });
  } catch (error) {
    console.error("Payment creation error:", error);
    return NextResponse.json({ error: "حدث خطأ في إنشاء طلب الدفع" }, { status: 500 });
  }
}
