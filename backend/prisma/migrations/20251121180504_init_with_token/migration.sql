-- CreateTable
CREATE TABLE "usuarios" (
    "id_usuario_pk" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre_usuario" TEXT NOT NULL,
    "identificacion" TEXT NOT NULL,
    "correo_usuario" TEXT NOT NULL,
    "telefono_usuario" TEXT,
    "direccion_usuario" TEXT,
    "avatar" TEXT,
    "password_usuario" TEXT NOT NULL,
    "token_jwt" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'activo',
    "creado_en" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_actualizacion" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "roles" (
    "id_rol_pk" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre_rol" TEXT NOT NULL,
    "descripcion" TEXT
);

-- CreateTable
CREATE TABLE "permisos" (
    "id_permiso_pk" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre_permiso" TEXT NOT NULL,
    "descripcion" TEXT
);

-- CreateTable
CREATE TABLE "usuario_roles" (
    "id_usuario_fk" INTEGER NOT NULL,
    "id_rol_fk" INTEGER NOT NULL,

    PRIMARY KEY ("id_usuario_fk", "id_rol_fk"),
    CONSTRAINT "usuario_roles_id_usuario_fk_fkey" FOREIGN KEY ("id_usuario_fk") REFERENCES "usuarios" ("id_usuario_pk") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "usuario_roles_id_rol_fk_fkey" FOREIGN KEY ("id_rol_fk") REFERENCES "roles" ("id_rol_pk") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "rol_permisos" (
    "id_rol_fk" INTEGER NOT NULL,
    "id_permiso_fk" INTEGER NOT NULL,

    PRIMARY KEY ("id_rol_fk", "id_permiso_fk"),
    CONSTRAINT "rol_permisos_id_rol_fk_fkey" FOREIGN KEY ("id_rol_fk") REFERENCES "roles" ("id_rol_pk") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "rol_permisos_id_permiso_fk_fkey" FOREIGN KEY ("id_permiso_fk") REFERENCES "permisos" ("id_permiso_pk") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "usuario_permisos" (
    "id_usuario_fk" INTEGER NOT NULL,
    "id_permiso_fk" INTEGER NOT NULL,

    PRIMARY KEY ("id_usuario_fk", "id_permiso_fk"),
    CONSTRAINT "usuario_permisos_id_usuario_fk_fkey" FOREIGN KEY ("id_usuario_fk") REFERENCES "usuarios" ("id_usuario_pk") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "usuario_permisos_id_permiso_fk_fkey" FOREIGN KEY ("id_permiso_fk") REFERENCES "permisos" ("id_permiso_pk") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "articulos" (
    "id_articulo_pk" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre_articulo" TEXT NOT NULL,
    "tipo_articulo" TEXT NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'empeñado',
    "valor_estimado" REAL NOT NULL,
    "creado_en" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_actualizacion" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_empeno_fk" INTEGER,
    CONSTRAINT "articulos_id_empeno_fk_fkey" FOREIGN KEY ("id_empeno_fk") REFERENCES "empenios" ("id_empeno_pk") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "empenios" (
    "id_empeno_pk" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "id_usuario_fk" INTEGER NOT NULL,
    "fecha_empeno" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "valor_total" REAL NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'activo',
    CONSTRAINT "empenios_id_usuario_fk_fkey" FOREIGN KEY ("id_usuario_fk") REFERENCES "usuarios" ("id_usuario_pk") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "prestamos" (
    "id_prestamo_pk" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "id_empeno_fk" INTEGER NOT NULL,
    "monto_prestamo" REAL NOT NULL,
    "interes_mensual" REAL NOT NULL,
    "fecha_inicio" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_fin" DATETIME,
    "estado" TEXT NOT NULL DEFAULT 'pendiente',
    CONSTRAINT "prestamos_id_empeno_fk_fkey" FOREIGN KEY ("id_empeno_fk") REFERENCES "empenios" ("id_empeno_pk") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "intereses" (
    "id_interes_pk" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "id_prestamo_fk" INTEGER NOT NULL,
    "mes_interes" TEXT NOT NULL,
    "valor_interes" REAL NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'generado',
    "fecha_calculada" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "intereses_id_prestamo_fk_fkey" FOREIGN KEY ("id_prestamo_fk") REFERENCES "prestamos" ("id_prestamo_pk") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_identificacion_key" ON "usuarios"("identificacion");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_correo_usuario_key" ON "usuarios"("correo_usuario");

-- CreateIndex
CREATE UNIQUE INDEX "roles_nombre_rol_key" ON "roles"("nombre_rol");

-- CreateIndex
CREATE UNIQUE INDEX "permisos_nombre_permiso_key" ON "permisos"("nombre_permiso");

-- CreateIndex
CREATE UNIQUE INDEX "prestamos_id_empeno_fk_key" ON "prestamos"("id_empeno_fk");
