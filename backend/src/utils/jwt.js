import jwt from "jsonwebtoken";

export const generarToken = (usuario, permisos = []) => {
  return jwt.sign(
    { id_usuario_pk: usuario.id_usuario_pk, correo_usuario: usuario.correo_usuario, permisos },
    process.env.JWT_SECRET,
    { expiresIn: "24h" }
  );
};

export const verificarToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};
