/*
  Warnings:

  - A unique constraint covering the columns `[alumno_id,fecha,tipo_registro,curso_materia_id,turno]` on the table `asistencias` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[tenant_id,nombre]` on the table `materias` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "SubjectStatus" AS ENUM ('REGULAR', 'LIBRE', 'INTENSIFICANDO', 'RECURSANDO', 'APROBADA');

-- CreateEnum
CREATE TYPE "AttendanceType" AS ENUM ('DAILY', 'SUBJECT');

-- CreateEnum
CREATE TYPE "AttendanceStatus" AS ENUM ('PRESENT', 'ABSENT', 'LATE', 'EARLY_LEAVE');

-- AlterTable
ALTER TABLE "asistencias" ADD COLUMN     "curso_materia_id" INTEGER,
ADD COLUMN     "estado" "AttendanceStatus" NOT NULL DEFAULT 'PRESENT',
ADD COLUMN     "horas_count" DOUBLE PRECISION NOT NULL DEFAULT 1,
ADD COLUMN     "tipo_registro" "AttendanceType" NOT NULL DEFAULT 'DAILY',
ADD COLUMN     "turno" TEXT,
ALTER COLUMN "tipo" DROP NOT NULL;

-- AlterTable
ALTER TABLE "estados_trayectoria" ADD COLUMN     "period" TEXT,
ADD COLUMN     "subject_status" "SubjectStatus" NOT NULL DEFAULT 'REGULAR';

-- CreateTable
CREATE TABLE "acciones_disciplinarias" (
    "id" SERIAL NOT NULL,
    "tenant_id" INTEGER NOT NULL,
    "alumno_id" INTEGER NOT NULL,
    "descripcion" TEXT NOT NULL,
    "severidad" TEXT NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "acciones_disciplinarias_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "acciones_disciplinarias_tenant_id_fecha_idx" ON "acciones_disciplinarias"("tenant_id", "fecha");

-- CreateIndex
CREATE INDEX "acciones_disciplinarias_alumno_id_fecha_idx" ON "acciones_disciplinarias"("alumno_id", "fecha");

-- CreateIndex
CREATE INDEX "asistencias_curso_materia_id_fecha_idx" ON "asistencias"("curso_materia_id", "fecha");

-- CreateIndex
CREATE UNIQUE INDEX "asistencias_alumno_id_fecha_tipo_registro_curso_materia_id__key" ON "asistencias"("alumno_id", "fecha", "tipo_registro", "curso_materia_id", "turno");

-- CreateIndex
CREATE UNIQUE INDEX "materias_tenant_id_nombre_key" ON "materias"("tenant_id", "nombre");

-- AddForeignKey
ALTER TABLE "asistencias" ADD CONSTRAINT "asistencias_curso_materia_id_fkey" FOREIGN KEY ("curso_materia_id") REFERENCES "curso_materia"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "acciones_disciplinarias" ADD CONSTRAINT "acciones_disciplinarias_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "acciones_disciplinarias" ADD CONSTRAINT "acciones_disciplinarias_alumno_id_fkey" FOREIGN KEY ("alumno_id") REFERENCES "alumnos"("id") ON DELETE CASCADE ON UPDATE CASCADE;
