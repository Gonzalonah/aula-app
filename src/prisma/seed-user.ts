import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const tenant = await prisma.tenant.findUnique({ where: { slug: "demo" } });
  if (!tenant) throw new Error("Primero corré el seed del tenant");

  const passwordHash = await bcrypt.hash("admin123", 10);

  const user = await prisma.user.upsert({
    where: { tenantId_email: { tenantId: tenant.id, email: "admin@demo.com" } },
    update: {},
    create: {
      tenantId: tenant.id,
      email: "admin@demo.com",
      password: passwordHash,
      name: "Admin Demo",
      role: "EDTE", // Le damos rol EDTE para que pueda tocar configuraciones
    },
  });

  console.log(`✅ Usuario creado: ${user.email} / admin123`);
}

main().finally(() => prisma.$disconnect());