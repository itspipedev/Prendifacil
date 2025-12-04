import * as yup from 'yup';

export const loginSchema = yup.object({
  identificacion: yup.string().required('La identificación es requerida'),
  password: yup.string().required('La contraseña es requerida'),
});

export const registerSchema = yup.object({
  nombre_usuario: yup.string().required('El nombre es requerido'),
  identificacion: yup.string().required('La identificación es requerida'),
  password: yup.string().min(6, 'La contraseña debe tener al menos 6 caracteres').required('La contraseña es requerida'),
  confirmPassword: yup.string()
    .oneOf([yup.ref('password'), null], 'Las contraseñas deben coincidir')
    .required('Confirmar contraseña es requerido'),
});
