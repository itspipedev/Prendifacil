/*
  Warnings:

  - You are about to drop the column `estado_articulo` on the `articulos` table. All the data in the column will be lost.
  - You are about to drop the column `estado_prestamo` on the `prestamos` table. All the data in the column will be lost.
  - You are about to drop the column `rol_usuario` on the `usuarios` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `articulos` DROP COLUMN `estado_articulo`,
    ADD COLUMN `creado_en` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `estado` ENUM('empeñado', 'retirado', 'disponible') NOT NULL DEFAULT 'empeñado',
    ADD COLUMN `fecha_actualizacion` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- AlterTable
ALTER TABLE `empenios` ADD COLUMN `estado` ENUM('activo', 'finalizado') NOT NULL DEFAULT 'activo';

-- AlterTable
ALTER TABLE `intereses` ADD COLUMN `estado` ENUM('generado', 'pendiente', 'pagado') NOT NULL DEFAULT 'generado';

-- AlterTable
ALTER TABLE `prestamos` DROP COLUMN `estado_prestamo`,
    ADD COLUMN `estado` ENUM('pendiente', 'pagado', 'vencido') NOT NULL DEFAULT 'pendiente',
    ADD COLUMN `fecha_fin` DATETIME(3) NULL,
    ADD COLUMN `fecha_inicio` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- AlterTable
ALTER TABLE `usuarios` DROP COLUMN `rol_usuario`,
    ADD COLUMN `estado` ENUM('activo', 'inactivo', 'suspendido') NOT NULL DEFAULT 'activo',
    ADD COLUMN `fecha_actualizacion` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- CreateTable
CREATE TABLE `roles` (
    `id_rol_pk` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre_rol` VARCHAR(191) NOT NULL,
    `descripcion` VARCHAR(191) NULL,

    UNIQUE INDEX `roles_nombre_rol_key`(`nombre_rol`),
    PRIMARY KEY (`id_rol_pk`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `permisos` (
    `id_permiso_pk` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre_permiso` VARCHAR(191) NOT NULL,
    `descripcion` VARCHAR(191) NULL,

    UNIQUE INDEX `permisos_nombre_permiso_key`(`nombre_permiso`),
    PRIMARY KEY (`id_permiso_pk`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `usuario_roles` (
    `id_usuario_fk` INTEGER NOT NULL,
    `id_rol_fk` INTEGER NOT NULL,

    PRIMARY KEY (`id_usuario_fk`, `id_rol_fk`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rol_permisos` (
    `id_rol_fk` INTEGER NOT NULL,
    `id_permiso_fk` INTEGER NOT NULL,

    PRIMARY KEY (`id_rol_fk`, `id_permiso_fk`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `usuario_roles` ADD CONSTRAINT `usuario_roles_id_usuario_fk_fkey` FOREIGN KEY (`id_usuario_fk`) REFERENCES `usuarios`(`id_usuario_pk`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `usuario_roles` ADD CONSTRAINT `usuario_roles_id_rol_fk_fkey` FOREIGN KEY (`id_rol_fk`) REFERENCES `roles`(`id_rol_pk`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rol_permisos` ADD CONSTRAINT `rol_permisos_id_rol_fk_fkey` FOREIGN KEY (`id_rol_fk`) REFERENCES `roles`(`id_rol_pk`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rol_permisos` ADD CONSTRAINT `rol_permisos_id_permiso_fk_fkey` FOREIGN KEY (`id_permiso_fk`) REFERENCES `permisos`(`id_permiso_pk`) ON DELETE RESTRICT ON UPDATE CASCADE;
