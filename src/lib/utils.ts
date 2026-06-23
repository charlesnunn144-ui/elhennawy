export function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

export function formatCurrency(amount: number | string): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return `${num.toFixed(2)} EGP`;
}

export function formatDate(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString("ar-EG", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatDateEn(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function generateInvoiceNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const random = Math.floor(Math.random() * 100000)
    .toString()
    .padStart(5, "0");
  return `INV-${y}${m}${d}-${random}`;
}

export function getDeviceInfo(userAgent: string): {
  device: string;
  browser: string;
  os: string;
} {
  const ua = userAgent.toLowerCase();
  let device = "Desktop";
  let browser = "Unknown";
  let os = "Unknown";

  if (/mobile|android|iphone|ipad|ipod/i.test(ua)) device = "Mobile";
  if (/tablet|ipad/i.test(ua)) device = "Tablet";

  if (ua.includes("chrome")) browser = "Chrome";
  else if (ua.includes("firefox")) browser = "Firefox";
  else if (ua.includes("safari")) browser = "Safari";
  else if (ua.includes("edge")) browser = "Edge";

  if (ua.includes("windows")) os = "Windows";
  else if (ua.includes("mac")) os = "macOS";
  else if (ua.includes("linux")) os = "Linux";
  else if (ua.includes("android")) os = "Android";
  else if (ua.includes("ios")) os = "iOS";

  return { device, browser, os };
}

export function isValidEgyptianPhone(phone: string): boolean {
  return /^01[0-9]{9}$/.test(phone);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function truncate(str: string, length: number): string {
  return str.length > length ? str.slice(0, length) + "..." : str;
}

export function getGradeLabel(grade: string, locale: "ar" | "en" = "ar"): string {
  const labels: Record<string, Record<string, string>> = {
    GRADE_3_PREPARATORY: { ar: "الصف الثالث الإعدادي", en: "3rd Preparatory" },
    GRADE_1_SECONDARY: { ar: "الصف الأول الثانوي", en: "1st Secondary" },
    GRADE_2_SECONDARY: { ar: "الصف الثاني الثانوي", en: "2nd Secondary" },
    GRADE_3_SECONDARY: { ar: "الصف الثالث الثانوي", en: "3rd Secondary" },
  };
  return labels[grade]?.[locale] || grade;
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
