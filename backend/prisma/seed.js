import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Crear roles
  const adminRole = await prisma.rol.upsert({
    where: { nombre_rol: 'Admin' },
    update: {},
    create: {
      nombre_rol: 'Admin',
      descripcion: 'Administrador del sistema'
    }
  });

  const userRole = await prisma.rol.upsert({
    where: { nombre_rol: 'Usuario' },
    update: {},
    create: {
      nombre_rol: 'Usuario',
      descripcion: 'Usuario regular'
    }
  });

  const guestRole = await prisma.rol.upsert({
    where: { nombre_rol: 'Guest' },
    update: {},
    create: {
      nombre_rol: 'Guest',
      descripcion: 'Invitado'
    }
  });

  // Crear permisos
  const permissions = [
    { nombre: 'crear_usuario', desc: 'Crear usuarios' },
    { nombre: 'leer_usuario', desc: 'Leer usuarios' },
    { nombre: 'actualizar_usuario', desc: 'Actualizar usuarios' },
    { nombre: 'eliminar_usuario', desc: 'Eliminar usuarios' },
    { nombre: 'crear_empeno', desc: 'Crear empeños' },
    { nombre: 'leer_empeno', desc: 'Leer empeños' },
    { nombre: 'actualizar_empeno', desc: 'Actualizar empeños' },
    { nombre: 'eliminar_empeno', desc: 'Eliminar empeños' },
    { nombre: 'crear_articulo', desc: 'Crear artículos' },
    { nombre: 'leer_articulo', desc: 'Leer artículos' },
    { nombre: 'actualizar_articulo', desc: 'Actualizar artículos' },
    { nombre: 'eliminar_articulo', desc: 'Eliminar artículos' },
    { nombre: 'crear_prestamo', desc: 'Crear préstamos' },
    { nombre: 'leer_prestamo', desc: 'Leer préstamos' },
    { nombre: 'actualizar_prestamo', desc: 'Actualizar préstamos' },
    { nombre: 'eliminar_prestamo', desc: 'Eliminar préstamos' },
    { nombre: 'crear_interes', desc: 'Crear intereses' },
    { nombre: 'leer_interes', desc: 'Leer intereses' },
    { nombre: 'actualizar_interes', desc: 'Actualizar intereses' },
    { nombre: 'eliminar_interes', desc: 'Eliminar intereses' },
    { nombre: 'ver_reportes', desc: 'Ver reportes' },
    { nombre: 'exportar_reportes', desc: 'Exportar reportes' }
  ];

  const createdPermissions = [];
  for (const perm of permissions) {
    const p = await prisma.permission.upsert({
      where: { nombre_permiso: perm.nombre },
      update: {},
      create: {
        nombre_permiso: perm.nombre,
        descripcion: perm.desc
      }
    });
    createdPermissions.push(p);
  }

  // Asignar permisos a roles
  // Admin: todos los permisos
  for (const perm of createdPermissions) {
    await prisma.rolePermission.upsert({
      where: { id_rol_fk_id_permiso_fk: { id_rol_fk: adminRole.id_rol_pk, id_permiso_fk: perm.id_permiso_pk } },
      update: {},
      create: {
        id_rol_fk: adminRole.id_rol_pk,
        id_permiso_fk: perm.id_permiso_pk
      }
    });
  }

  // Usuario: permisos limitados (leer, crear empeños, etc.)
  const userPerms = ['crear_empeno', 'leer_empeno', 'leer_articulo', 'leer_prestamo', 'leer_interes'];
  for (const permName of userPerms) {
    const perm = createdPermissions.find(p => p.nombre_permiso === permName);
    if (perm) {
      await prisma.rolePermission.upsert({
        where: { id_rol_fk_id_permiso_fk: { id_rol_fk: userRole.id_rol_pk, id_permiso_fk: perm.id_permiso_pk } },
        update: {},
        create: {
          id_rol_fk: userRole.id_rol_pk,
          id_permiso_fk: perm.id_permiso_pk
        }
      });
    }
  }

  // Guest: solo leer algunos
  const guestPerms = ['leer_empeno', 'leer_articulo'];
  for (const permName of guestPerms) {
    const perm = createdPermissions.find(p => p.nombre_permiso === permName);
    if (perm) {
      await prisma.rolePermission.upsert({
        where: { id_rol_fk_id_permiso_fk: { id_rol_fk: guestRole.id_rol_pk, id_permiso_fk: perm.id_permiso_pk } },
        update: {},
        create: {
          id_rol_fk: guestRole.id_rol_pk,
          id_permiso_fk: perm.id_permiso_pk
        }
      });
    }
  }

  // Crear usuario admin
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const adminUser = await prisma.usuario.upsert({
    where: { correo_usuario: 'admin@prendifacil.com' },
    update: {},
    create: {
      nombre_usuario: 'Administrador',
      identificacion: '123456789',
      correo_usuario: 'admin@prendifacil.com',
      password_usuario: hashedPassword,
      estado: 'activo'
    }
  });

  // Asignar rol admin al usuario
  await prisma.userRole.upsert({
    where: { id_usuario_fk_id_rol_fk: { id_usuario_fk: adminUser.id_usuario_pk, id_rol_fk: adminRole.id_rol_pk } },
    update: {},
    create: {
      id_usuario_fk: adminUser.id_usuario_pk,
      id_rol_fk: adminRole.id_rol_pk
    }
  });

  console.log('Seeds ejecutados correctamente');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });