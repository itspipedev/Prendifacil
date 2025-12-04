-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_articulos" (
    "id_articulo_pk" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre_articulo" TEXT NOT NULL,
    "tipo_articulo" TEXT NOT NULL,
    "valor_estimado" REAL NOT NULL DEFAULT 0,
    "estado" TEXT NOT NULL DEFAULT 'empeñado',
    "imagen_url" TEXT,
    "creado_en" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_actualizacion" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_empeno_fk" INTEGER,
    CONSTRAINT "articulos_id_empeno_fk_fkey" FOREIGN KEY ("id_empeno_fk") REFERENCES "empenios" ("id_empeno_pk") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_articulos" ("creado_en", "estado", "fecha_actualizacion", "id_articulo_pk", "id_empeno_fk", "nombre_articulo", "tipo_articulo") SELECT "creado_en", "estado", "fecha_actualizacion", "id_articulo_pk", "id_empeno_fk", "nombre_articulo", "tipo_articulo" FROM "articulos";
DROP TABLE "articulos";
ALTER TABLE "new_articulos" RENAME TO "articulos";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
