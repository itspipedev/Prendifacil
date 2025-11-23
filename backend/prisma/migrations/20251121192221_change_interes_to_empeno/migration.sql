/*
  Warnings:

  - You are about to drop the column `id_prestamo_fk` on the `intereses` table. All the data in the column will be lost.
  - Added the required column `id_empeno_fk` to the `intereses` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_intereses" (
    "id_interes_pk" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "id_empeno_fk" INTEGER NOT NULL,
    "mes_interes" TEXT NOT NULL,
    "valor_interes" REAL NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'generado',
    "fecha_calculada" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "intereses_id_empeno_fk_fkey" FOREIGN KEY ("id_empeno_fk") REFERENCES "empenios" ("id_empeno_pk") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_intereses" ("estado", "fecha_calculada", "id_interes_pk", "mes_interes", "valor_interes") SELECT "estado", "fecha_calculada", "id_interes_pk", "mes_interes", "valor_interes" FROM "intereses";
DROP TABLE "intereses";
ALTER TABLE "new_intereses" RENAME TO "intereses";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
