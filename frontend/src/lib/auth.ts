import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

const getAllowedDomains = (): string[] => {
  const domains = process.env.ALLOWED_EMAIL_DOMAINS || "";
  return domains.split(",").map((e) => e.trim()).filter(Boolean);
};

const isEmailAllowed = (email: string): boolean => {
  const allowedDomains = getAllowedDomains();
  if (allowedDomains.length === 0) return true; // No restriction if not set
  return allowedDomains.some((domain) => {
    if (domain.startsWith(".")) {
      return email.endsWith(domain);
    }
    return email.split("@")[1] === domain;
  });
};

const getAdminEmails = (): string[] => {
  const emails = process.env.ADMIN_EMAILS || "";
  return emails.split(",").map((e) => e.trim()).filter(Boolean);
};

export const isAdminEmail = (email: string): boolean => {
  return getAdminEmails().includes(email);
};

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          prompt: "select_account",
        },
      },
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      if (!user.email) return false;
      if (!isEmailAllowed(user.email)) {
        return "/auth/error?error=AccessDenied";
      }
      return true;
    },
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        token.picture = user.image;
        token.role = user.email && isAdminEmail(user.email) ? "ADMIN" : "STUDENT";
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        (session.user as any).id = token.sub;
        (session.user as any).role = token.role || "STUDENT";
        session.user.email = token.email as string;
        session.user.name = token.name as string;
        session.user.image = token.picture as string;
      }
      return session;
    },
  },
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60, // 7 days
  },
  pages: {
    signIn: "/",
    error: "/auth/error",
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === "development",
};
