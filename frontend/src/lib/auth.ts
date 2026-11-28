import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

const getAdminEmails = (): string[] => {
  const emails = process.env.ADMIN_EMAILS || "";
  return emails.split(",").map((e) => e.trim()).filter(Boolean);
};

const isAdminEmail = (email: string): boolean => {
  return getAdminEmails().includes(email);
};

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      if (!user.email) return false;
      return true;
    },
    async session({ session, token }) {
      if (session.user && token?.sub) {
        (session.user as any).id = token.sub;
        (session.user as any).role = token.email && isAdminEmail(token.email as string) ? "ADMIN" : "STUDENT";
      }
      return session;
    },
    async jwt({ token, user }) {
      if (user?.email) {
        token.role = isAdminEmail(user.email) ? "ADMIN" : "STUDENT";
      }
      return token;
    },
  },
  session: { strategy: "jwt" },
  pages: {
    signIn: "/",
    error: "/api/auth/error",
  },
  secret: process.env.NEXTAUTH_SECRET,
};
