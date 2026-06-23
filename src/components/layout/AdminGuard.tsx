"use client";

import { useSession } from "next-auth/react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/i18n/client";
import { LoadingPage } from "@/components/ui/Loading";

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const locale = useLocale();
  const isAdmin = (session?.user as any)?.role === "ADMIN";

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push(`/${locale}/login`);
    } else if (status === "authenticated" && !isAdmin) {
      router.push(`/${locale}/dashboard`);
    }
  }, [status, isAdmin, router, locale]);

  if (status === "loading" || !session) {
    return <LoadingPage />;
  }

  if (!isAdmin) {
    return null;
  }

  return <>{children}</>;
}
