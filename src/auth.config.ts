import type { NextAuthConfig } from "next-auth";

/**
 * Konfigurasi Auth.js tanpa akses database — dipakai bersama oleh `proxy.ts` dan `auth.ts`.
 * Validasi sesi ke database (akun aktif, sessionVersion) ada di `auth.ts`.
 */
export const authConfig = {
  pages: { signIn: "/admin/login" },
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 }, // 8 jam
  providers: [],
  callbacks: {
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      session.user.role = token.role;
      session.user.mustChangePassword = token.mustChangePassword;
      return session;
    },
  },
} satisfies NextAuthConfig;
