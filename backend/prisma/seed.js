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
    // Permisos de gestión del sistema
    { nombre: 'gestionar_permisos', desc: 'Gestionar permisos del sistema' },
    { nombre: 'gestionar_roles', desc: 'Gestionar roles del sistema' },
    { nombre: 'gestionar_usuarios', desc: 'Gestionar usuarios del sistema' },
    // Permisos de usuarios
    { nombre: 'crear_usuarios', desc: 'Crear usuarios' },
    { nombre: 'ver_usuarios', desc: 'Ver usuarios' },
    { nombre: 'actualizar_usuarios', desc: 'Actualizar usuarios' },
    { nombre: 'eliminar_usuarios', desc: 'Eliminar usuarios' },
    // Permisos de empeños
    { nombre: 'crear_empenos', desc: 'Crear empeños' },
    { nombre: 'ver_empenos', desc: 'Ver empeños' },
    { nombre: 'actualizar_empenos', desc: 'Actualizar empeños' },
    { nombre: 'eliminar_empenos', desc: 'Eliminar empeños' },
    // Permisos de artículos
    { nombre: 'crear_articulos', desc: 'Crear artículos' },
    { nombre: 'ver_articulos', desc: 'Ver artículos' },
    { nombre: 'actualizar_articulos', desc: 'Actualizar artículos' },
    { nombre: 'eliminar_articulos', desc: 'Eliminar artículos' },
    // Permisos de préstamos
    { nombre: 'crear_prestamos', desc: 'Crear préstamos' },
    { nombre: 'ver_prestamos', desc: 'Ver préstamos' },
    { nombre: 'actualizar_prestamos', desc: 'Actualizar préstamos' },
    { nombre: 'eliminar_prestamos', desc: 'Eliminar préstamos' },
    // Permisos de intereses
    { nombre: 'crear_intereses', desc: 'Crear intereses' },
    { nombre: 'ver_intereses', desc: 'Ver intereses' },
    { nombre: 'actualizar_intereses', desc: 'Actualizar intereses' },
    { nombre: 'eliminar_intereses', desc: 'Eliminar intereses' },
    // Permisos de reportes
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

  // Usuario: permisos limitados (ver, crear empeños, etc.)
  const userPerms = ['ver_usuarios', 'crear_empenos', 'ver_empenos', 'actualizar_empenos', 'ver_articulos', 'crear_articulos', 'actualizar_articulos', 'ver_prestamos', 'crear_prestamos', 'actualizar_prestamos', 'ver_intereses', 'gestionar_intereses', 'ver_reportes'];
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

  // Guest: solo ver algunos
  const guestPerms = ['ver_empenos', 'ver_articulos'];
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

  // Asignar permisos directos al usuario admin
  for (const perm of createdPermissions) {
    await prisma.userPermission.upsert({
      where: { id_usuario_fk_id_permiso_fk: { id_usuario_fk: adminUser.id_usuario_pk, id_permiso_fk: perm.id_permiso_pk } },
      update: {},
      create: {
        id_usuario_fk: adminUser.id_usuario_pk,
        id_permiso_fk: perm.id_permiso_pk
      }
    });
  }

  // Crear usuarios adicionales
  const hashedPasswordUser1 = await bcrypt.hash('user123', 10);
  const user1 = await prisma.usuario.upsert({
    where: { correo_usuario: 'juan.perez@example.com' },
    update: {},
    create: {
      nombre_usuario: 'Juan Pérez',
      identificacion: '987654321',
      correo_usuario: 'juan.perez@example.com',
      telefono_usuario: '+57 300 123 4567',
      direccion_usuario: 'Calle 10 #20-30, Bogotá',
      password_usuario: hashedPasswordUser1,
      estado: 'activo'
    }
  });

  await prisma.userRole.upsert({
    where: { id_usuario_fk_id_rol_fk: { id_usuario_fk: user1.id_usuario_pk, id_rol_fk: userRole.id_rol_pk } },
    update: {},
    create: {
      id_usuario_fk: user1.id_usuario_pk,
      id_rol_fk: userRole.id_rol_pk
    }
  });

  const hashedPasswordUser2 = await bcrypt.hash('user456', 10);
  const user2 = await prisma.usuario.upsert({
    where: { correo_usuario: 'maria.gomez@example.com' },
    update: {},
    create: {
      nombre_usuario: 'María Gómez',
      identificacion: '456789123',
      correo_usuario: 'maria.gomez@example.com',
      telefono_usuario: '+57 301 234 5678',
      direccion_usuario: 'Carrera 15 #45-60, Medellín',
      password_usuario: hashedPasswordUser2,
      estado: 'activo'
    }
  });

  await prisma.userRole.upsert({
    where: { id_usuario_fk_id_rol_fk: { id_usuario_fk: user2.id_usuario_pk, id_rol_fk: userRole.id_rol_pk } },
    update: {},
    create: {
      id_usuario_fk: user2.id_usuario_pk,
      id_rol_fk: userRole.id_rol_pk
    }
  });

  const hashedPasswordUser3 = await bcrypt.hash('user789', 10);
  const user3 = await prisma.usuario.upsert({
    where: { correo_usuario: 'carlos.rodriguez@example.com' },
    update: {},
    create: {
      nombre_usuario: 'Carlos Rodríguez',
      identificacion: '321654987',
      correo_usuario: 'carlos.rodriguez@example.com',
      telefono_usuario: '+57 302 345 6789',
      direccion_usuario: 'Avenida 5 #12-34, Cali',
      password_usuario: hashedPasswordUser3,
      estado: 'activo'
    }
  });

  await prisma.userRole.upsert({
    where: { id_usuario_fk_id_rol_fk: { id_usuario_fk: user3.id_usuario_pk, id_rol_fk: userRole.id_rol_pk } },
    update: {},
    create: {
      id_usuario_fk: user3.id_usuario_pk,
      id_rol_fk: userRole.id_rol_pk
    }
  });

  const hashedPasswordGuest = await bcrypt.hash('guest123', 10);
  const guestUser = await prisma.usuario.upsert({
    where: { correo_usuario: 'guest@example.com' },
    update: {},
    create: {
      nombre_usuario: 'Invitado Ejemplo',
      identificacion: '654321987',
      correo_usuario: 'guest@example.com',
      telefono_usuario: '+57 303 456 7890',
      direccion_usuario: 'Plaza Mayor, Cartagena',
      password_usuario: hashedPasswordGuest,
      estado: 'activo'
    }
  });

  await prisma.userRole.upsert({
    where: { id_usuario_fk_id_rol_fk: { id_usuario_fk: guestUser.id_usuario_pk, id_rol_fk: guestRole.id_rol_pk } },
    update: {},
    create: {
      id_usuario_fk: guestUser.id_usuario_pk,
      id_rol_fk: guestRole.id_rol_pk
    }
  });

  // Crear empeños con artículos asociados
  const empeno1 = await prisma.empeño.create({
    data: {
      id_usuario_fk: user1.id_usuario_pk,
      fecha_empeno: new Date('2024-10-01'),
      valor_total: 2500000,
      estado: 'activo',
      articulos: {
        create: [
          {
            nombre_articulo: 'Reloj Rolex Submariner',
            tipo_articulo: 'Reloj',
            estado: 'empeñado'
          },
          {
            nombre_articulo: 'Cadena de oro 18k',
            tipo_articulo: 'Joya',
            estado: 'empeñado'
          }
        ]
      }
    }
  });

  const empeno2 = await prisma.empeño.create({
    data: {
      id_usuario_fk: user2.id_usuario_pk,
      fecha_empeno: new Date('2024-09-15'),
      valor_total: 1800000,
      estado: 'activo',
      articulos: {
        create: [
          {
            nombre_articulo: 'Laptop Dell XPS 13',
            tipo_articulo: 'Electrónico',
            estado: 'empeñado'
          }
        ]
      }
    }
  });

  const empeno3 = await prisma.empeño.create({
    data: {
      id_usuario_fk: user3.id_usuario_pk,
      fecha_empeno: new Date('2024-08-20'),
      valor_total: 3200000,
      estado: 'activo',
      articulos: {
        create: [
          {
            nombre_articulo: 'Anillo de diamantes',
            tipo_articulo: 'Joya',
            estado: 'empeñado'
          },
          {
            nombre_articulo: 'Cámara Canon EOS R',
            tipo_articulo: 'Electrónico',
            estado: 'empeñado'
          }
        ]
      }
    }
  });

  // Crear préstamos asociados a empeños
  const prestamo1 = await prisma.prestamo.create({
    data: {
      id_empeno_fk: empeno1.id_empeno_pk,
      monto_prestamo: 2000000,
      fecha_inicio: new Date('2024-10-01'),
      fecha_fin: new Date('2025-04-01'),
      estado: 'pendiente'
    }
  });

  const prestamo2 = await prisma.prestamo.create({
    data: {
      id_empeno_fk: empeno2.id_empeno_pk,
      monto_prestamo: 1500000,
      fecha_inicio: new Date('2024-09-15'),
      fecha_fin: new Date('2025-03-15'),
      estado: 'pendiente'
    }
  });

  // Segundo préstamo para empeño1
  const prestamo1b = await prisma.prestamo.create({
    data: {
      id_empeno_fk: empeno1.id_empeno_pk,
      monto_prestamo: 500000,
      fecha_inicio: new Date('2024-11-01'),
      fecha_fin: new Date('2025-02-01'),
      estado: 'pendiente'
    }
  });

  // Crear intereses generados para los empeños
  await prisma.interes.createMany({
    data: [
      {
        id_empeno_fk: empeno1.id_empeno_pk,
        mes_interes: '2024-11',
        valor_interes: 100000, // 5% de 2000000
        estado: 'generado',
        fecha_calculada: new Date('2024-11-01')
      },
      {
        id_empeno_fk: empeno1.id_empeno_pk,
        mes_interes: '2024-12',
        valor_interes: 100000,
        estado: 'pendiente',
        fecha_calculada: new Date('2024-12-01')
      },
      {
        id_empeno_fk: empeno1.id_empeno_pk,
        mes_interes: '2025-01',
        valor_interes: 25000, // 5% de 500000
        estado: 'generado',
        fecha_calculada: new Date('2025-01-01')
      },
      {
        id_empeno_fk: empeno2.id_empeno_pk,
        mes_interes: '2024-10',
        valor_interes: 60000, // 4% de 1500000
        estado: 'pagado',
        fecha_calculada: new Date('2024-10-01')
      },
      {
        id_empeno_fk: empeno2.id_empeno_pk,
        mes_interes: '2024-11',
        valor_interes: 60000,
        estado: 'generado',
        fecha_calculada: new Date('2024-11-01')
      }
    ]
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