import * as yup from 'yup';

export const usuarioSchema = yup.object({
  nombre_usuario: yup.string().required('El nombre es requerido'),
  identificacion: yup.string().required('La identificación es requerida'),
  correo_usuario: yup.string().email('Correo inválido').required('El correo es requerido'),
  telefono_usuario: yup.string().nullable(),
  direccion_usuario: yup.string().nullable(),
  estado: yup.string().oneOf(['activo', 'inactivo', 'suspendido']).required('El estado es requerido'),
  password_usuario: yup.string().test('password-validation', 'La contraseña es requerida', function(value) {
    const { isEdit } = this.options.context || {};
    // Si es creación, la contraseña es obligatoria
    if (!isEdit && !value) {
      return this.createError({ message: 'La contraseña es requerida' });
    }
    // Si hay valor, validar longitud mínima
    if (value && value.length < 6) {
      return this.createError({ message: 'La contraseña debe tener al menos 6 caracteres' });
    }
    return true;
  }),
  rol: yup.number().required('Debe seleccionar un rol').typeError('Debe seleccionar un rol'),
  permisos: yup.array().of(yup.number()),
});
