import { prisma } from "@/lib/db";

type NotificationType = "SUBSCRIPTION_APPROVED" | "SUBSCRIPTION_REJECTED" | "NEW_LESSON" | "NEW_EXAM" | "EXAM_REMINDER" | "LESSONS_BACKLOG" | "PLATFORM_UPDATE" | "GENERAL";

interface SendNotificationParams {
  userId: string;
  type: NotificationType;
  title: string;
  titleAr: string;
  message: string;
  messageAr: string;
  link?: string;
}

export async function sendNotification(params: SendNotificationParams) {
  await prisma.notification.create({
    data: {
      userId: params.userId,
      type: params.type,
      title: params.title,
      titleAr: params.titleAr,
      message: params.message,
      messageAr: params.messageAr,
      link: params.link,
    },
  });
}

export async function notifyPaymentApproved(userId: string, courseName: string, courseNameAr: string) {
  await sendNotification({
    userId,
    type: "SUBSCRIPTION_APPROVED",
    title: "Subscription Approved",
    titleAr: "تم قبول الاشتراك",
    message: `Your subscription to ${courseName} has been approved. You can now access the course.`,
    messageAr: `تم قبول اشتراكك في ${courseNameAr}. يمكنك الآن الوصول إلى الكورس.`,
    link: "/dashboard/courses",
  });
}

export async function notifyPaymentRejected(userId: string, courseName: string, courseNameAr: string, reason: string) {
  await sendNotification({
    userId,
    type: "SUBSCRIPTION_REJECTED",
    title: "Subscription Rejected",
    titleAr: "تم رفض الاشتراك",
    message: `Your subscription to ${courseName} has been rejected. Reason: ${reason}`,
    messageAr: `تم رفض اشتراكك في ${courseNameAr}. السبب: ${reason}`,
    link: "/dashboard/payments",
  });
}

export async function notifyNewLesson(userIds: string[], courseName: string, courseNameAr: string, lessonTitle: string, lessonTitleAr: string) {
  for (const userId of userIds) {
    await sendNotification({
      userId,
      type: "NEW_LESSON",
      title: "New Lesson Added",
      titleAr: "درس جديد",
      message: `A new lesson "${lessonTitle}" has been added to ${courseName}.`,
      messageAr: `تم إضافة درس جديد "${lessonTitleAr}" في ${courseNameAr}.`,
      link: "/dashboard/courses",
    });
  }
}

export async function notifyNewExam(userIds: string[], courseName: string, courseNameAr: string, examTitle: string, examTitleAr: string) {
  for (const userId of userIds) {
    await sendNotification({
      userId,
      type: "NEW_EXAM",
      title: "New Exam Added",
      titleAr: "امتحان جديد",
      message: `A new exam "${examTitle}" has been added to ${courseName}.`,
      messageAr: `تم إضافة امتحان جديد "${examTitleAr}" في ${courseNameAr}.`,
      link: "/dashboard/courses",
    });
  }
}

export async function getUnreadCount(userId: string): Promise<number> {
  return prisma.notification.count({
    where: { userId, isRead: false },
  });
}
