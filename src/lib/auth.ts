import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import type { NextAuthConfig } from "next-auth";

export const authConfig: NextAuthConfig = {
  providers: [
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && 
      process.env.GOOGLE_CLIENT_ID !== "your-google-client-id"
      ? [Google({
          clientId: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          authorization: {
            params: {
              prompt: "consent",
              access_type: "offline",
              response_type: "code",
            },
          },
        })]
      : []),
    Credentials({
      name: "credentials",
      credentials: {
        identifier: { label: "Email or Phone", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.identifier || !credentials?.password) return null;

        const identifier = credentials.identifier as string;
        const password = credentials.password as string;

        const isEmail = identifier.includes("@");
        
        const user = isEmail
          ? await prisma.user.findUnique({ where: { email: identifier } })
          : await prisma.user.findUnique({ where: { phone: identifier } });

        if (!user) throw new Error("المستخدم غير موجود");
        if (user.status !== "ACTIVE") throw new Error("الحساب غير نشط");

        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) throw new Error("كلمة المرور غير صحيحة");

        await prisma.loginHistory.create({
          data: {
            userId: user.id,
            isSuccessful: true,
          },
        });

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          phone: user.phone,
          role: user.role,
          grade: user.grade,
          courseType: user.courseType,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id!;
        token.role = (user as any).role;
        token.phone = (user as any).phone;
        token.grade = (user as any).grade;
        token.courseType = (user as any).courseType;
      }
      if (account?.provider === "google") {
        const dbUser = await prisma.user.findUnique({
          where: { email: token.email! },
        });
        if (dbUser) {
          token.id = dbUser.id;
          token.role = dbUser.role;
          token.phone = dbUser.phone;
          token.grade = dbUser.grade;
          token.courseType = dbUser.courseType;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        (session.user as any).role = token.role;
        (session.user as any).phone = token.phone;
        (session.user as any).grade = token.grade;
        (session.user as any).courseType = token.courseType;
      }
      return session;
    },
    async signIn({ account, profile }) {
      if (account?.provider === "google") {
        const email = profile?.email;
        if (!email) return false;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
          throw new Error("هذا البريد الإلكتروني غير مرتبط بأي حساب على المنصة");
        }
        if (user.status !== "ACTIVE") {
          throw new Error("الحساب غير نشط");
        }
        return true;
      }
      return true;
    },
  },
  pages: {
    signIn: "/ar/login",
    error: "/ar/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  secret: process.env.NEXTAUTH_SECRET,
  trustHost: true,
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
