import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import type { RoleName } from "@prisma/client";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        // 1. Host -> subdominio (hardcodeado a "demo" para probar)
        const host = headers().get("host") || "";
        // const subdomain = host.split(".")[0];
        const subdomain = "demo"; // Hardcodeado solo para probar

        // 2. Buscar el tenant por slug
        const tenant = await prisma.tenant.findUnique({
          where: { slug: subdomain },
        });

        if (!tenant || !tenant.isActive) {
          throw new Error("Colegio no encontrado o inactivo");
        }

        // 3. Buscar el usuario por email (User es multi-tenant vía UserRole)
        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
          include: {
            userRoles: {
              where: { tenantId: tenant.id, activo: true },
              include: { role: true },
              take: 1,
            },
          },
        });

        if (!user || user.userRoles.length === 0) return null;

        // 4. Verificar contraseña
        const isValid = await bcrypt.compare(
          credentials.password as string,
          user.passwordHash
        );

        if (!isValid) return null;

        // 5. Tomamos el primer rol activo en ese tenant
        const userRole = user.userRoles[0];

        // 6. Datos para el token
        return {
          id: String(user.id),
          email: user.email,
          name: `${user.nombre} ${user.apellido}`.trim(),
          role: userRole.role.nombre as RoleName,
          tenantId: String(tenant.id),
          tenantSlug: tenant.slug,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
        token.tenantId = (user as any).tenantId;
        token.tenantSlug = (user as any).tenantSlug;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role;
        (session.user as any).tenantId = token.tenantId;
        (session.user as any).tenantSlug = token.tenantSlug;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
});