import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "@/auth.config";
import { prisma } from "@/lib/prisma";
import { verifyDummy, verifyPassword } from "@/lib/password";
import { clearRateLimit, getClientIp, hitRateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validators/auth";

class RateLimitedError extends CredentialsSignin {
  code = "rate_limited";
}

const LOGIN_WINDOW_SEC = 15 * 60;
const LOGIN_MAX_PER_IP = 20;
const LOGIN_MAX_PER_EMAIL = 5;

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw, request) {
        const parsed = loginSchema.safeParse(raw);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;

        // Rate limit per IP dan per email (melindungi juga endpoint callback Auth.js langsung).
        const ip = getClientIp(request.headers);
        const byIp = await hitRateLimit(`login:ip:${ip}`, LOGIN_MAX_PER_IP, LOGIN_WINDOW_SEC);
        const byEmail = await hitRateLimit(`login:email:${email}`, LOGIN_MAX_PER_EMAIL, LOGIN_WINDOW_SEC);
        if (!byIp.ok || !byEmail.ok) throw new RateLimitedError();

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !user.isActive) {
          await verifyDummy(password);
          return null;
        }
        if (!(await verifyPassword(user.passwordHash, password))) return null;

        await clearRateLimit(`login:email:${email}`);
        await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          mustChangePassword: user.mustChangePassword,
          sessionVersion: user.sessionVersion,
        };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.role = user.role;
        token.mustChangePassword = user.mustChangePassword;
        token.sessionVersion = user.sessionVersion;
        return token;
      }
      // Validasi ulang setiap request: akun nonaktif / sessionVersion berubah => sesi batal.
      if (!token.sub) return null;
      const current = await prisma.user.findUnique({
        where: { id: token.sub },
        select: { name: true, email: true, role: true, isActive: true, mustChangePassword: true, sessionVersion: true },
      });
      if (!current || !current.isActive || current.sessionVersion !== token.sessionVersion) return null;
      token.name = current.name;
      token.email = current.email;
      token.role = current.role;
      token.mustChangePassword = current.mustChangePassword;
      return token;
    },
  },
});
