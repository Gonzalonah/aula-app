// prisma/seed.ts
import { PrismaClient, RoleName } from '@prisma/client'
const prisma = new PrismaClient()

const roles = [
  { nombre: RoleName.SUPER_ADMIN, descripcion: 'Super administrador global' },
  { nombre: RoleName.ADMIN,       descripcion: 'Administrador del colegio' },
  { nombre: RoleName.EDTE,        descripcion: 'Equipo de Trayectoria Escolar' },
  { nombre: RoleName.TEACHER,     descripcion: 'Docente' },
  { nombre: RoleName.PRECEPTOR,   descripcion: 'Preceptor' },
  { nombre: RoleName.STUDENT,     descripcion: 'Alumno' },
  { nombre: RoleName.PARENT,      descripcion: 'Familiar' },
]

for (const r of roles) {
  await prisma.role.upsert({
    where: { nombre: r.nombre },
    update: { descripcion: r.descripcion },
    create: r,
  })
}