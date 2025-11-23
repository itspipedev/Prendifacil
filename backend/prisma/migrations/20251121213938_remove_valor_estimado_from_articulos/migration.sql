/*
  Warnings:

  - You are about to drop the column `valor_estimado` on the `articulos` table. All the data in the column will be lost.
  - You are about to drop the column `interes_mensual` on the `prestamos` table. All the data in the column will be lost.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_articulos" (
    "id_articulo_pk" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre_articulo" TEXT NOT NULL,
    "tipo_articulo" TEXT NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'empeñado',
    "creado_en" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_actualizacion" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_empeno_fk" INTEGER,
    CONSTRAINT "articulos_id_empeno_fk_fkey" FOREIGN KEY ("id_empeno_fk") REFERENCES "empenios" ("id_empeno_pk") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_articulos" ("creado_en", "estado", "fecha_actualizacion", "id_articulo_pk", "id_empeno_fk", "nombre_articulo", "tipo_articulo") SELECT "creado_en", "estado", "fecha_actualizacion", "id_articulo_pk", "id_empeno_fk", "nombre_articulo", "tipo_articulo" FROM "articulos";
DROP TABLE "articulos";
ALTER TABLE "new_articulos" RENAME TO "articulos";
CREATE TABLE "new_prestamos" (
    "id_prestamo_pk" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "id_empeno_fk" INTEGER NOT NULL,
    "monto_prestamo" REAL NOT NULL,
    "fecha_inicio" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_fin" DATETIME,
    "estado" TEXT NOT NULL DEFAULT 'pendiente',
    CONSTRAINT "prestamos_id_empeno_fk_fkey" FOREIGN KEY ("id_empeno_fk") REFERENCES "empenios" ("id_empeno_pk") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_prestamos" ("estado", "fecha_fin", "fecha_inicio", "id_empeno_fk", "id_prestamo_pk", "monto_prestamo") SELECT "estado", "fecha_fin", "fecha_inicio", "id_empeno_fk", "id_prestamo_pk", "monto_prestamo" FROM "prestamos";
DROP TABLE "prestamos";
ALTER TABLE "new_prestamos" RENAME TO "prestamos";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
