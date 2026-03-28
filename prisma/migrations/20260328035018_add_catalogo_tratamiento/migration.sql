-- CreateTable (primero, porque Tratamiento depende de ella)
CREATE TABLE "CatalogoTratamiento" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "esConsulta" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "CatalogoTratamiento_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CatalogoTratamiento_nombre_key" ON "CatalogoTratamiento"("nombre");

-- Insertar catálogo completo
INSERT INTO "CatalogoTratamiento" ("nombre", "esConsulta") VALUES ('Consulta/Revisión', true);
INSERT INTO "CatalogoTratamiento" ("nombre", "esConsulta") VALUES ('Extracción', false);
INSERT INTO "CatalogoTratamiento" ("nombre", "esConsulta") VALUES ('Limpieza', false);
INSERT INTO "CatalogoTratamiento" ("nombre", "esConsulta") VALUES ('Blanqueamiento', false);
INSERT INTO "CatalogoTratamiento" ("nombre", "esConsulta") VALUES ('Ortodoncia', false);
INSERT INTO "CatalogoTratamiento" ("nombre", "esConsulta") VALUES ('Endodoncia', false);

-- AlterTable Cita
ALTER TABLE "Cita" ADD COLUMN "adelanto" DECIMAL(10,2);

-- AlterTable Tratamiento: agregar catalogoId como nullable primero
ALTER TABLE "Tratamiento" ADD COLUMN "catalogoId" INTEGER;

-- Asignar catálogo por defecto a los registros existentes
UPDATE "Tratamiento" SET "catalogoId" = (
    SELECT "id" FROM "CatalogoTratamiento" WHERE "nombre" = 'Consulta/Revisión' LIMIT 1
);

-- Ahora sí hacerla NOT NULL
ALTER TABLE "Tratamiento" ALTER COLUMN "catalogoId" SET NOT NULL;

-- Eliminar columna nombre
ALTER TABLE "Tratamiento" DROP COLUMN "nombre";

-- Hacer costoTotal nullable
ALTER TABLE "Tratamiento" ALTER COLUMN "costoTotal" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Tratamiento" ADD CONSTRAINT "Tratamiento_catalogoId_fkey" FOREIGN KEY ("catalogoId") REFERENCES "CatalogoTratamiento"("id") ON DELETE RESTRICT ON UPDATE CASCADE;