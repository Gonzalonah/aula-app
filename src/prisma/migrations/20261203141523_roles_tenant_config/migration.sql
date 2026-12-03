/*
  Warnings:

  - A unique constraint covering the columns `[slug]` on the table `tenants` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[custom_domain]` on the table `tenants` will be added. If there are existing duplicate values, this will fail.
  - Changed the type of `nombre` on the `roles` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Added the required column `slug` to the `tenants` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `tenants` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "RoleName" AS ENUM ('SUPER_ADMIN', 'ADMIN', 'EDTE', 'TEACHER', 'PRECEPTOR', 'STUDENT', 'PARENT');

-- CreateEnum
CREATE TYPE "Orientacion" AS ENUM ('BACHILLER', 'TECNICO');

-- AlterTable
ALTER TABLE "roles" DROP COLUMN "nombre",
ADD COLUMN     "nombre" "RoleName" NOT NULL;

-- AlterTable
ALTER TABLE "tenants" ADD COLUMN     "custom_domain" TEXT,
ADD COLUMN     "is_active" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "orientation" "Orientacion" NOT NULL DEFAULT 'BACHILLER',
ADD COLUMN     "slug" TEXT NOT NULL,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
ALTER COLUMN "color_primario" SET DEFAULT '#2563eb';

-- CreateIndex
CREATE UNIQUE INDEX "roles_nombre_key" ON "roles"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "tenants_slug_key" ON "tenants"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "tenants_custom_domain_key" ON "tenants"("custom_domain");
