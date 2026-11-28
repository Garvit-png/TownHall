import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  max: 20, // Increased for extreme concurrency
  min: 2,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
  allowExitOnIdle: false,
  maxUses: 7500,
});

const getAllowedDomains = (): string[] => {
  const domains = process.env.ALLOWED_EMAIL_DOMAINS || "";
  return domains.split(",").map((e) => e.trim()).filter(Boolean);
};

const isEmailAllowed = (email: string): boolean => {
  const allowedDomains = getAllowedDomains();
  if (allowedDomains.length === 0) return true;
  return allowedDomains.some((domain) => {
    if (domain.startsWith(".")) return email.endsWith(domain);
    return email.split("@")[1] === domain;
  });
};

export const isAdminEmail = (email: string): boolean => {
  const emails = process.env.ADMIN_EMAILS || "";
  return emails.split(",").map((e) => e.trim()).includes(email);
};

async function upsertUser(email: string, name: string | null, image: string | null, role: string) {
  try {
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
