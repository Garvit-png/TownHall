import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

// Get allowed email domains from environment
const getAllowedDomains = (): string[] => {
  const domains = process.env.ALLOWED_EMAIL_DOMAINS || "";
  return domains.split(",").map((d) => d.trim()).filter(Boolean);
};

// Get admin emails from environment
const getAdminEmails = (): string[] => {
  const emails = process.env.ADMIN_EMAILS || "";
  return emails.split(",").map((e) => e.trim()).filter(Boolean);
};

// Check if email matches allowed domains
const isEmailAllowed = (email: string): boolean => {
  const allowedDomains = getAllowedDomains();
  return allowedDomains.some((domain) => {
    if (domain.startsWith(".")) {
      return email.endsWith(domain);
    }
    const emailDomain = email.split("@")[1];
    return emailDomain === domain;
  });
};

const isAdminEmail = (email: string): boolean => {
  return getAdminEmails().includes(email);
};

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      // Allow all emails for now - domain restriction can be re-enabled later
      if (!user.email) return false;
      return true;
    },
    async session({ session, token }) {
      if (session.user && token?.sub) {
        session.user.id = token.sub;
        session.user.role = token.email && isAdminEmail(token.email as string) ? "ADMIN" : "STUDENT";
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
  secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET,
});
