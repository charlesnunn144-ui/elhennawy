import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { generateInvoiceNumber } from "@/lib/utils";
import { notifyPaymentApproved, notifyPaymentRejected } from "@/lib/notifications";
import { updateRankings } from "@/lib/rankings";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    if ((session?.user as any)?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { status, rejectionReason } = body;

    if (!["APPROVED", "REJECTED"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const payment = await prisma.payment.findUnique({
      where: { id },
      include: { course: true, user: true },
    });

    if (!payment) {
      return NextResponse.json({ error: "Payment not found" }, { status: 404 });
    }
    if (payment.status !== "PENDING") {
      return NextResponse.json({ error: "Payment already reviewed" }, { status: 400 });
    }

    await prisma.payment.update({
      where: { id },
      data: {
        status,
        rejectionReason: status === "REJECTED" ? rejectionReason : null,
        reviewedBy: session!.user.id,
        reviewedAt: new Date(),
      },
    });

    if (status === "APPROVED") {
      await Promise.all([
        prisma.subscription.create({
          data: {
            userId: payment.userId,
            courseId: payment.courseId,
          },
        }),
        prisma.invoice.create({
          data: {
            paymentId: payment.id,
            invoiceNumber: generateInvoiceNumber(),
            userId: payment.userId,
            amount: payment.amount,
            status: "APPROVED",
            paidAt: new Date(),
          },
        }),
        notifyPaymentApproved(payment.userId, payment.course.title, payment.course.titleAr),
      ]);

      const user = await prisma.user.findUnique({ where: { id: payment.userId } });
      if (user) {
        await updateRankings(user.grade);
      }
    } else {
      await notifyPaymentRejected(payment.userId, payment.course.title, payment.course.titleAr, rejectionReason || "");
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Review payment error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
