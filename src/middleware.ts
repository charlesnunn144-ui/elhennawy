import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";

const locales = ["ar", "en"];
const defaultLocale = "ar";

function getLocale(request: NextRequest): string {
  const acceptLanguage = request.headers.get("accept-language") || "";
  if (acceptLanguage.startsWith("en")) return "en";
  return defaultLocale;
}

function pathnameStartsWithLocale(pathname: string): string | false {
  for (const locale of locales) {
    if (pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`) {
      return locale;
    }
  }
  return false;
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const matchingLocale = pathnameStartsWithLocale(pathname);

  const publicPaths = ["/login", "/register"];
  const isPublic = publicPaths.some((p) => pathname.includes(p));

  const locale = matchingLocale || getLocale(request);

  if (!matchingLocale) {
    const newUrl = new URL(`/${locale}${pathname === "/" ? "" : pathname}${search}`, request.url);
    return NextResponse.redirect(newUrl);
  }

  const pathnameWithoutLocale = pathname.slice(locale.length + 1) || "/";

  if (!isPublic && !pathnameWithoutLocale.startsWith("api")) {
    const session = await auth();
    if (!session) {
      const loginUrl = new URL(`/${locale}/login`, request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  const response = NextResponse.next();
  
  response.headers.set("X-Locale", locale);
  response.headers.set("X-DNS-Prefetch-Control", "on");

  return response;
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|uploads|images).*)",
  ],
};
