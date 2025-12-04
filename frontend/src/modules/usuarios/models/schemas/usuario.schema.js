import * as yup from 'yup';

export const usuarioSchema = yup.object({
  nombre_usuario: yup.string().required('El nombre es requerido'),
  identificacion: yup.string().required('La identificación es requerida'),
  correo_usuario: yup.string().email('Correo inválido').required('El correo es requerido'),
  telefono_usuario: yup.string().nullable(),
  direccion_usuario: yup.string().nullable(),
  password_usuario: yup.string().test('password-required', 'La contraseña es requerida', function(value) {
    // Si es edición (tiene id), la contraseña es opcional
    if (this.options.context?.isEdit && !value) return true;
    // Si es creación, es obligatoria
    if (!this.options.context?.isEdit && !value) return false;
    return true;
  }).min(6, 'La contraseña debe tener al menos 6 caracteres'),
  rol: yup.string().required('El rol es requerido'),
});
