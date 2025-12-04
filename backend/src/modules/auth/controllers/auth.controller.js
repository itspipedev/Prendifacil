import { prisma } from "../../../common/config/db.js";
import bcrypt from "bcryptjs";
import { generarToken } from "../../../common/utils/jwt.js";

export const registrar = async (req, res) => {
    try {
      const { nombre_usuario, identificacion, correo_usuario, password_usuario } = req.body;
      const avatar = req.file ? `/uploads/avatars/${req.file.filename}` : null;
      console.log('AuthController: Datos recibidos en registro:', { nombre_usuario, identificacion, correo_usuario, password_usuario: '***', avatar });

      // Validaciones
      if (!nombre_usuario || !identificacion || !correo_usuario || !password_usuario) {
        return res.status(400).json({ msg: "Todos los campos son requeridos" });
      }

     const existeCorreo = await prisma.usuario.findUnique({ where: { correo_usuario } });
     if (existeCorreo) return res.status(400).json({ msg: "El correo ya está registrado" });

     const existeIdent = await prisma.usuario.findUnique({ where: { identificacion } });
     if (existeIdent) return res.status(400).json({ msg: "La identificación ya está registrada" });

     const hash = await bcrypt.hash(password_usuario, 10);
     const nuevo = await prisma.usuario.create({
       data: {
         nombre_usuario,
         identificacion,
         correo_usuario,
         avatar,
         password_usuario: hash,
         estado: "activo"
       },
     });

    // Asignar rol de usuario por defecto
    const userRole = await prisma.rol.findUnique({ where: { nombre_rol: "Usuario" } });
    if (userRole) {
      await prisma.userRole.create({
        data: {
          id_usuario_fk: nuevo.id_usuario_pk,
          id_rol_fk: userRole.id_rol_pk
        }
      });
    }

    // Obtener usuario con roles y permisos
    const userWithRoles = await prisma.usuario.findUnique({
      where: { id_usuario_pk: nuevo.id_usuario_pk },
      include: {
        roles: {
          include: {
            rol: {
              include: {
                permisos: {
                  include: {
                    permiso: true
                  }
                }
              }
            }
          }
        },
        permissions: {
          include: {
            permiso: true
          }
        }
      }
    });

    // Recopilar permisos
    const permisos = new Set();
    userWithRoles.roles.forEach(ur => {
      ur.rol.permisos.forEach(rp => {
        permisos.add(rp.permiso.nombre_permiso);
      });
    });
    userWithRoles.permissions.forEach(up => {
      permisos.add(up.permiso.nombre_permiso);
    });
    const permisosArray = Array.from(permisos);

    const token = generarToken(userWithRoles, permisosArray);

    // Guardar token en la base de datos
    await prisma.usuario.update({
      where: { id_usuario_pk: userWithRoles.id_usuario_pk },
      data: { token_jwt: token }
    });

    const userResponse = {
      id: userWithRoles.id_usuario_pk,
      nombre_usuario: userWithRoles.nombre_usuario,
      correo_usuario: userWithRoles.correo_usuario,
      avatar: userWithRoles.avatar,
      roles: userWithRoles.roles.map(ur => ur.rol.nombre_rol),
      permisos: permisosArray
    };

    res.status(201).json({
      msg: "Usuario registrado con éxito",
      token,
      user: userResponse
    });
  } catch (error) {
    console.error("Error en registro:", error);
    res.status(500).json({ error: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { correo_usuario, password_usuario } = req.body;

    if (!correo_usuario || !password_usuario) {
      return res.status(400).json({ msg: "Correo y contraseña son requeridos" });
    }

    const user = await prisma.usuario.findUnique({
      where: { correo_usuario },
      include: {
        roles: {
          include: {
            rol: {
              include: {
                permisos: {
                  include: {
                    permiso: true
                  }
                }
              }
            }
          }
        },
        permissions: {
          include: {
            permiso: true
          }
        }
      }
    });

    console.log('AuthController: Usuario encontrado en login:', user ? { correo: user.correo_usuario, estado: user.estado } : 'No encontrado');

    if (!user) return res.status(404).json({ msg: "Usuario no encontrado" });

    if (user.estado !== "activo") {
      return res.status(403).json({ msg: "Usuario inactivo o suspendido" });
    }

    const valido = await bcrypt.compare(password_usuario, user.password_usuario);
    if (!valido) return res.status(401).json({ msg: "Contraseña incorrecta" });

    // Recopilar permisos del usuario
    const permisos = new Set();
    user.roles.forEach(ur => {
      ur.rol.permisos.forEach(rp => {
        permisos.add(rp.permiso.nombre_permiso);
      });
    });
    user.permissions.forEach(up => {
      permisos.add(up.permiso.nombre_permiso);
    });
    const permisosArray = Array.from(permisos);

    const token = generarToken(user, permisosArray);

    // Guardar token en la base de datos
    await prisma.usuario.update({
      where: { id_usuario_pk: user.id_usuario_pk },
      data: { token_jwt: token }
    });

    const userResponse = {
      id: user.id_usuario_pk,
      nombre_usuario: user.nombre_usuario,
      correo_usuario: user.correo_usuario,
      telefono_usuario: user.telefono_usuario,
      direccion_usuario: user.direccion_usuario,
      avatar: user.avatar,
      roles: user.roles.map(ur => ur.rol.nombre_rol),
      permisos: permisosArray
    };

    res.json({
      msg: "Inicio de sesión exitoso",
      token,
      user: userResponse
    });
  } catch (error) {
    console.error("Error en login:", error);
    res.status(500).json({ error: error.message });
  }
};

export const logout = async (req, res) => {
  try {
    // Limpiar token en la base de datos
    await prisma.usuario.update({
      where: { id_usuario_pk: req.usuario.id_usuario_pk },
      data: { token_jwt: null }
    });

    res.json({ msg: "Sesión cerrada exitosamente" });
  } catch (error) {
    console.error("Error en logout:", error);
    res.status(500).json({ error: error.message });
  }
};
