/*
  Warnings:

  - The values [PENDIENTE,CONFIRMADA,CANCELADA] on the enum `EstadoCita` will be removed. If these variants are still used in the database, this will fail.
  - The values [PENDIENTE] on the enum `EstadoTratamiento` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "EstadoCita_new" AS ENUM ('PROGRAMADA', 'COMPLETADA');
ALTER TABLE "public"."Cita" ALTER COLUMN "estado" DROP DEFAULT;
ALTER TABLE "Cita" ALTER COLUMN "estado" TYPE "EstadoCita_new" USING ("estado"::text::"EstadoCita_new");
ALTER TYPE "EstadoCita" RENAME TO "EstadoCita_old";
ALTER TYPE "EstadoCita_new" RENAME TO "EstadoCita";
DROP TYPE "public"."EstadoCita_old";
ALTER TABLE "Cita" ALTER COLUMN "estado" SET DEFAULT 'PROGRAMADA';
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "EstadoTratamiento_new" AS ENUM ('EN_PROGRESO', 'COMPLETADO', 'CANCELADO');
ALTER TABLE "public"."Tratamiento" ALTER COLUMN "estado" DROP DEFAULT;
ALTER TABLE "Tratamiento" ALTER COLUMN "estado" TYPE "EstadoTratamiento_new" USING ("estado"::text::"EstadoTratamiento_new");
ALTER TYPE "EstadoTratamiento" RENAME TO "EstadoTratamiento_old";
ALTER TYPE "EstadoTratamiento_new" RENAME TO "EstadoTratamiento";
DROP TYPE "public"."EstadoTratamiento_old";
ALTER TABLE "Tratamiento" ALTER COLUMN "estado" SET DEFAULT 'EN_PROGRESO';
COMMIT;

-- AlterTable
ALTER TABLE "Cita" ALTER COLUMN "estado" SET DEFAULT 'PROGRAMADA';

-- AlterTable
ALTER TABLE "Tratamiento" ALTER COLUMN "estado" SET DEFAULT 'EN_PROGRESO';
