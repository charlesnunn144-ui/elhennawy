import type { 
  User, Course, Lesson, Exam, Question, Subscription, Payment, 
  Invoice, LoginHistory, AiUsage, StudyPlan, PerformanceAnalysis, 
  Notification, Ranking, ExamResult 
} from "@prisma/client";

export type SafeUser = Omit<User, "passwordHash"> & {
  passwordHash?: never;
};

export type { 
  User, Course, Lesson, Exam, Question, Subscription, Payment, 
  Invoice, LoginHistory, AiUsage, StudyPlan, PerformanceAnalysis, 
  Notification, Ranking, ExamResult 
};

export type Grade = "GRADE_3_PREPARATORY" | "GRADE_1_SECONDARY" | "GRADE_2_SECONDARY" | "GRADE_3_SECONDARY";
export type CourseType = "ARABIC" | "LANGUAGES";
export type PaymentMethod = "VODAFONE_CASH" | "INSTAPAY";
export type PaymentStatus = "PENDING" | "APPROVED" | "REJECTED";
export type UserRole = "STUDENT" | "ADMIN";
export type UserStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED";
export type AIAssistantType = "CHEMISTRY" | "PLATFORM";
export type NotificationType = "SUBSCRIPTION_APPROVED" | "SUBSCRIPTION_REJECTED" | "NEW_LESSON" | "NEW_EXAM" | "EXAM_REMINDER" | "LESSONS_BACKLOG" | "PLATFORM_UPDATE" | "GENERAL";
export type ExamType = "WEEKLY" | "MONTHLY" | "SEMESTER" | "FINAL";

export interface LoginInput {
  identifier: string;
  password: string;
}

export interface RegisterInput {
  name: string;
  phone: string;
  parentPhone: string;
  email?: string;
  password: string;
  confirmPassword: string;
  grade: string;
  courseType: string;
}

export interface PaymentInput {
  courseId: string;
  method: string;
  fromPhone: string;
  fromName: string;
  amount: string;
  receiptImage: string;
}

export interface AIQueryInput {
  assistantType: "CHEMISTRY" | "PLATFORM";
  query: string;
}

export interface StudyPlanInput {
  grade: string;
  studyHoursPerDay: number;
  studentLevel: string;
  examDate?: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface DashboardStats {
  totalCourses: number;
  activeSubscriptions: number;
  completedExams: number;
  ranking: number | null;
  upcomingExams: number;
  unreadNotifications: number;
}

export interface AdminStats {
  totalUsers: number;
  totalPayments: number;
  pendingPayments: number;
  totalRevenue: number;
  activeSubscriptions: number;
  totalCourses: number;
  newUsersThisMonth: number;
  revenueThisMonth: number;
}
