import jwt from "jsonwebtoken";

export const generarToken = (usuario) => {
  return jwt.sign(
    { id_usuario_pk: usuario.id_usuario_pk, correo_usuario: usuario.correo_usuario },
    process.env.JWT_SECRET,
    { expiresIn: "2h" }
  );
};

export const verificarToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};
