-- CreateTable
CREATE TABLE `usuarios` (
    `id_usuario_pk` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre_usuario` VARCHAR(191) NOT NULL,
    `identificacion` VARCHAR(191) NOT NULL,
    `correo_usuario` VARCHAR(191) NOT NULL,
    `telefono_usuario` VARCHAR(191) NULL,
    `direccion_usuario` VARCHAR(191) NULL,
    `password_usuario` VARCHAR(191) NOT NULL,
    `creado_en` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `usuarios_identificacion_key`(`identificacion`),
    UNIQUE INDEX `usuarios_correo_usuario_key`(`correo_usuario`),
    PRIMARY KEY (`id_usuario_pk`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `articulos` (
    `id_articulo_pk` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre_articulo` VARCHAR(191) NOT NULL,
    `tipo_articulo` VARCHAR(191) NOT NULL,
    `estado_articulo` VARCHAR(191) NOT NULL DEFAULT 'empeñado',
    `valor_estimado` DOUBLE NOT NULL,
    `id_empeno_fk` INTEGER NULL,

    PRIMARY KEY (`id_articulo_pk`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `empenios` (
    `id_empeno_pk` INTEGER NOT NULL AUTO_INCREMENT,
    `id_usuario_fk` INTEGER NOT NULL,
    `fecha_empeno` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `valor_total` DOUBLE NOT NULL,

    PRIMARY KEY (`id_empeno_pk`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `prestamos` (
    `id_prestamo_pk` INTEGER NOT NULL AUTO_INCREMENT,
    `id_empeno_fk` INTEGER NOT NULL,
    `monto_prestamo` DOUBLE NOT NULL,
    `interes_mensual` DOUBLE NOT NULL,
    `estado_prestamo` VARCHAR(191) NOT NULL DEFAULT 'activo',

    UNIQUE INDEX `prestamos_id_empeno_fk_key`(`id_empeno_fk`),
    PRIMARY KEY (`id_prestamo_pk`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `intereses` (
    `id_interes_pk` INTEGER NOT NULL AUTO_INCREMENT,
    `id_prestamo_fk` INTEGER NOT NULL,
    `mes_interes` VARCHAR(191) NOT NULL,
    `valor_interes` DOUBLE NOT NULL,
    `fecha_calculada` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id_interes_pk`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `articulos` ADD CONSTRAINT `articulos_id_empeno_fk_fkey` FOREIGN KEY (`id_empeno_fk`) REFERENCES `empenios`(`id_empeno_pk`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `empenios` ADD CONSTRAINT `empenios_id_usuario_fk_fkey` FOREIGN KEY (`id_usuario_fk`) REFERENCES `usuarios`(`id_usuario_pk`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `prestamos` ADD CONSTRAINT `prestamos_id_empeno_fk_fkey` FOREIGN KEY (`id_empeno_fk`) REFERENCES `empenios`(`id_empeno_pk`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `intereses` ADD CONSTRAINT `intereses_id_prestamo_fk_fkey` FOREIGN KEY (`id_prestamo_fk`) REFERENCES `prestamos`(`id_prestamo_pk`) ON DELETE RESTRICT ON UPDATE CASCADE;
