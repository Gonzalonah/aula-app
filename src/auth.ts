import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        // 1. Obtener el host para saber de qué colegio es
        const host = headers().get("host") || "";
        const subdomain = host.split(".")[0];

        // 2. Buscar el tenant
        const tenant = await prisma.tenant.findUnique({
          where: { slug: subdomain },
        });

        if (!tenant) throw new Error("Colegio no encontrado");

        // 3. Buscar el usuario en ESE colegio específico
        const user = await prisma.user.findUnique({
          where: {
            tenantId_email: {
              tenantId: tenant.id,
              email: credentials.email as string,
            },
          },
        });

        if (!user || !user.isActive) return null;

        // 4. Verificar contraseña
        const isValid = await bcrypt.compare(
          credentials.password as string,
          user.password
        );

        if (!isValid) return null;

        // 5. Retornar datos para el token
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          tenantId: user.tenantId,
        };
      },
    }),
  ],
  callbacks: {
    // Guardamos los datos extra en el JWT
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
        token.tenantId = (user as any).tenantId;
      }
      return token;
    },
    // Pasamos los datos del JWT a la sesión del cliente
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role;
        (session.user as any).tenantId = token.tenantId;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login", // Le decimos que use nuestra pantalla personalizada
  },
  session: {
    strategy: "jwt",
  },
});