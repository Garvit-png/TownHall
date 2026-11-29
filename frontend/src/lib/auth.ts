import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { getPool } from "./db";

const getAllowedDomains = (): string[] => {
  const domains = process.env.ALLOWED_EMAIL_DOMAINS || "";
  return domains.split(",").map((e) => e.trim()).filter(Boolean);
};

const isEmailAllowed = (email: string): boolean => {
  const allowedDomains = getAllowedDomains();
  if (allowedDomains.length === 0) return true;
  return allowedDomains.some((domain) => {
    // If domain starts with ".", check if email ends with it
    // e.g., ".rishihood.edu.in" matches "abc.rishihood.edu.in" and "nst.rishihood.edu.in"
    if (domain.startsWith(".")) {
      return email.endsWith(domain);
    }
    // If domain starts with "@", check exact domain match
    // e.g., "@rishihood.edu.in" matches "user@rishihood.edu.in"
    if (domain.startsWith("@")) {
      return email.endsWith(domain);
    }
    // Otherwise check exact domain after @
    // e.g., "rishihood.edu.in" matches "user@rishihood.edu.in"
    return email.split("@")[1] === domain;
  });
};

export const isAdminEmail = (email: string): boolean => {
  const emails = process.env.ADMIN_EMAILS || "";
  return emails.split(",").map((e) => e.trim()).includes(email);
};

async function upsertUser(email: string, name: string | null, image: string | null, role: string) {
  try {
    const pool = getPool();
    await pool.query(
      `INSERT INTO users (email, name, image, role, updated_at)
       VALUES ($1, $2, $3, $4, NOW())
       ON CONFLICT (email) DO UPDATE SET
         name = EXCLUDED.name,
         image = EXCLUDED.image,
         updated_at = NOW()`,
      [email, name, image, role]
    );
  } catch (err) {
    console.error("Failed to upsert user:", err);
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: { prompt: "select_account" },
      },
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      if (!user.email) return false;
      if (!isEmailAllowed(user.email)) {
        return "/auth/error?error=AccessDenied";
      }
      const role = isAdminEmail(user.email) ? "ADMIN" : "STUDENT";
      await upsertUser(user.email, user.name || null, user.image || null, role);
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.role = isAdminEmail(user.email!) ? "ADMIN" : "STUDENT";
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        (session.user as any).id = token.sub;
        (session.user as any).role = token.role || "STUDENT";
      }
      return session;
    },
  },
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60,
  },
  pages: {
    signIn: "/",
    error: "/auth/error",
  },
  secret: process.env.NEXTAUTH_SECRET,
};
