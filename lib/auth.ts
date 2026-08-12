import type { AuthOptions, User } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { prisma } from "@/lib/prisma";

const ADMIN_EMAIL = "lamzy103@gmail.com";

/** Konfigurasi NextAuth Google dengan sinkronisasi role ke MongoDB. */
export const authOptions: AuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "missing-google-client-id",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "missing-google-client-secret"
    })
  ],
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt" },
  callbacks: {
    /** Membuat user baru atau memperbarui profil Google yang sudah ada. */
    async signIn({ user }) {
      if (!user.email) return false;
      await prisma.user.upsert({
        where: { email: user.email },
        update: { name: user.name, image: user.image },
        create: {
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.email === ADMIN_EMAIL ? "ADMIN" : "USER"
        }
      });
      return true;
    },
    /** Menyimpan id dan role database ke dalam JWT. */
    async jwt({ token, user }) {
      if (user?.email) {
        const dbUser = await prisma.user.findUnique({ where: { email: user.email } });
        token.id = dbUser?.id;
        token.role = dbUser?.role ?? "USER";
      }
      return token;
    },
    /** Membuat data session siap dipakai komponen client. */
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id || "";
        session.user.role = token.role || "USER";
      }
      return session;
    }
  }
};

/** Menguji akses admin secara konsisten di API route dan server component. */
export function isAdmin(user?: Pick<User, "email"> & { role?: string }) {
  return user?.email === ADMIN_EMAIL && user?.role === "ADMIN";
}