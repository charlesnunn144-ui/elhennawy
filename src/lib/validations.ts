import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string()
    .min(3, "الاسم يجب أن يحتوي على 3 كلمات على الأقل")
    .refine(
      (val) => val.trim().split(/\s+/).length >= 3,
      "الاسم يجب أن يحتوي على 3 كلمات على الأقل"
    ),
  phone: z
    .string()
    .regex(/^01[0-9]{9}$/, "رقم الهاتف غير صحيح"),
  parentPhone: z
    .string()
    .regex(/^01[0-9]{9}$/, "رقم ولي الأمر غير صحيح"),
  email: z
    .string()
    .email("البريد الإلكتروني غير صحيح")
    .optional()
    .or(z.literal("")),
  password: z
    .string()
    .min(8, "كلمة المرور يجب أن تكون 8 أحرف على الأقل"),
  confirmPassword: z.string(),
  grade: z.string().min(1, "الرجاء اختيار الصف الدراسي"),
  courseType: z.string().min(1, "الرجاء اختيار النوع"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "كلمة المرور غير متطابقة",
  path: ["confirmPassword"],
});

export const loginSchema = z.object({
  identifier: z.string().min(1, "الرجاء إدخال رقم الهاتف أو البريد الإلكتروني"),
  password: z.string().min(1, "الرجاء إدخال كلمة المرور"),
});

export const paymentSchema = z.object({
  courseId: z.string().min(1, "الرجاء اختيار الكورس"),
  method: z.enum(["VODAFONE_CASH", "INSTAPAY"]),
  fromPhone: z
    .string()
    .regex(/^01[0-9]{9}$/, "رقم الهاتف غير صحيح"),
  fromName: z.string().min(1, "الرجاء إدخال اسم الحساب"),
  amount: z.string().min(1, "الرجاء إدخال المبلغ"),
  receiptImage: z.string().min(1, "الرجاء إرفاق صورة الإيصال"),
});

export const aiQuerySchema = z.object({
  assistantType: z.enum(["CHEMISTRY", "PLATFORM"]),
  query: z.string().min(1, "الرجاء إدخال السؤال").max(5000),
});

export const studyPlanSchema = z.object({
  grade: z.string().min(1, "الرجاء اختيار الصف"),
  studyHoursPerDay: z.number().min(1).max(24),
  studentLevel: z.string().min(1, "الرجاء اختيار المستوى"),
  examDate: z.string().optional(),
});

export const reviewPaymentSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED"]),
  rejectionReason: z.string().optional(),
});

export type RegisterFormData = z.infer<typeof registerSchema>;
export type LoginFormData = z.infer<typeof loginSchema>;
export type PaymentFormData = z.infer<typeof paymentSchema>;
export type AIQueryFormData = z.infer<typeof aiQuerySchema>;
export type StudyPlanFormData = z.infer<typeof studyPlanSchema>;
export type ReviewPaymentFormData = z.infer<typeof reviewPaymentSchema>;
