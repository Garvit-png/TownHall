import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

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
      // Subdomain wildcard: .rishihood.edu.in matches abc.rishihood.edu.in
      return email.endsWith(domain);
    }
    // Exact domain match
    const emailDomain = email.split("@")[1];
    return emailDomain === domain;
  });
};

// Check if email is admin
const isAdminEmail = (email: string): boolean => {
  const adminEmails = getAdminEmails();
  return adminEmails.includes(email);
};

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      // Check if email is allowed
      if (!user.email || !isEmailAllowed(user.email)) {
        console.log(`Sign-in denied for email: ${user.email}`);
        return false; // Reject sign-in
      }

      // If email is allowed, allow sign-in
      return true;
    },
    async session({ session, token }) {
      // Add user info to session
      if (session.user && token) {
        session.user.id = token.sub!;
        session.user.role = token.email && isAdminEmail(token.email) ? "ADMIN" : "STUDENT";
      }
      return session;
    },
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
        token.role = user.email && isAdminEmail(user.email) ? "ADMIN" : "STUDENT";
      }
      return token;
    },
  },
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/",
    error: "/",
  },
  secret: process.env.NEXTAUTH_SECRET,
};
