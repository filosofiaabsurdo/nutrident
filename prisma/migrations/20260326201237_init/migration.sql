-- CreateEnum
CREATE TYPE "EstadoCita" AS ENUM ('PENDIENTE', 'CONFIRMADA', 'CANCELADA', 'COMPLETADA');

-- CreateEnum
CREATE TYPE "EstadoTratamiento" AS ENUM ('PENDIENTE', 'EN_PROGRESO', 'COMPLETADO', 'CANCELADO');

-- CreateEnum
CREATE TYPE "Cara" AS ENUM ('VESTIBULAR', 'LINGUAL', 'MESIAL', 'DISTAL', 'OCLUSAL');

-- CreateEnum
CREATE TYPE "EstadoCara" AS ENUM ('SANO', 'CARIES', 'OBTURADO', 'EXTRACCION', 'CORONA');

-- CreateTable
CREATE TABLE "Paciente" (
    "id" SERIAL NOT NULL,
    "nombres" TEXT NOT NULL,
    "apellidos" TEXT NOT NULL,
    "telefono" TEXT,

    CONSTRAINT "Paciente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Cita" (
    "id" SERIAL NOT NULL,
    "pacienteId" INTEGER NOT NULL,
    "tratamientoId" INTEGER,
    "fechaHora" TIMESTAMP(3) NOT NULL,
    "duracion" INTEGER NOT NULL,
    "estado" "EstadoCita" NOT NULL DEFAULT 'PENDIENTE',

    CONSTRAINT "Cita_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tratamiento" (
    "id" SERIAL NOT NULL,
    "pacienteId" INTEGER NOT NULL,
    "nombre" TEXT NOT NULL,
    "costoTotal" DECIMAL(10,2) NOT NULL,
    "estado" "EstadoTratamiento" NOT NULL DEFAULT 'PENDIENTE',

    CONSTRAINT "Tratamiento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Abono" (
    "id" SERIAL NOT NULL,
    "tratamientoId" INTEGER NOT NULL,
    "monto" DECIMAL(10,2) NOT NULL,
    "fechaPago" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Abono_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Odontograma" (
    "id" SERIAL NOT NULL,
    "pacienteId" INTEGER NOT NULL,

    CONSTRAINT "Odontograma_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Diente" (
    "id" SERIAL NOT NULL,
    "odontogramaId" INTEGER NOT NULL,
    "numeroDiente" INTEGER NOT NULL,
    "notas" TEXT,

    CONSTRAINT "Diente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CaraDiente" (
    "id" SERIAL NOT NULL,
    "dienteId" INTEGER NOT NULL,
    "cara" "Cara" NOT NULL,
    "estado" "EstadoCara" NOT NULL,

    CONSTRAINT "CaraDiente_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Odontograma_pacienteId_key" ON "Odontograma"("pacienteId");

-- CreateIndex
CREATE UNIQUE INDEX "Diente_odontogramaId_numeroDiente_key" ON "Diente"("odontogramaId", "numeroDiente");

-- CreateIndex
CREATE UNIQUE INDEX "CaraDiente_dienteId_cara_key" ON "CaraDiente"("dienteId", "cara");

-- AddForeignKey
ALTER TABLE "Cita" ADD CONSTRAINT "Cita_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "Paciente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cita" ADD CONSTRAINT "Cita_tratamientoId_fkey" FOREIGN KEY ("tratamientoId") REFERENCES "Tratamiento"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tratamiento" ADD CONSTRAINT "Tratamiento_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "Paciente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Abono" ADD CONSTRAINT "Abono_tratamientoId_fkey" FOREIGN KEY ("tratamientoId") REFERENCES "Tratamiento"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Odontograma" ADD CONSTRAINT "Odontograma_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "Paciente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Diente" ADD CONSTRAINT "Diente_odontogramaId_fkey" FOREIGN KEY ("odontogramaId") REFERENCES "Odontograma"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaraDiente" ADD CONSTRAINT "CaraDiente_dienteId_fkey" FOREIGN KEY ("dienteId") REFERENCES "Diente"("id") ON DELETE CASCADE ON UPDATE CASCADE;
