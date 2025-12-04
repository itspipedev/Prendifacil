import * as yup from 'yup';
import { userService } from '../../services/userService';

export const userSchema = yup.object({
  nombre_usuario: yup.string().min(2, 'El nombre debe tener al menos 2 caracteres').required('El nombre es requerido'),
  identificacion: yup.string().matches(/^\d+$/, 'La identificación debe contener solo números').required('La identificación es requerida').test('unique-identificacion', 'Esta identificación ya está registrada', async function(value) {
    if (!value) return true;
    try {
      const response = await userService.getUsers({ identificacion: value });
      const users = response.data.usuarios || response.data;
      const isEdit = this.options.context?.isEdit;
      const id = this.options.context?.id;
      if (isEdit && id) {
        return users.filter(u => u.id_usuario_pk != id).length === 0;
      } else {
        return users.length === 0;
      }
    } catch (err) {
      console.error('Error verificando duplicado identificación:', err);
      return true;
    }
  }),
  correo_usuario: yup.string().email('Correo inválido').required('El correo es requerido').test('unique-correo', 'Este correo ya está registrado', async function(value) {
    if (!value) return true;
    try {
      const response = await userService.getUsers({ correo_usuario: value });
      const users = response.data.usuarios || response.data;
      const isEdit = this.options.context?.isEdit;
      const id = this.options.context?.id;
      if (isEdit && id) {
        return users.filter(u => u.id_usuario_pk != id).length === 0;
      } else {
        return users.length === 0;
      }
    } catch (err) {
      console.error('Error verificando duplicado correo:', err);
      return true;
    }
  }),
  telefono_usuario: yup.string().matches(/^\d*$/, 'El teléfono debe contener solo números'),
  direccion_usuario: yup.string(),
  estado: yup.string().oneOf(['activo', 'inactivo', 'suspendido']).required('El estado es requerido'),
  roles: yup.array().of(yup.number()).min(1, 'Debe seleccionar al menos un rol'),
  permisos: yup.array().of(yup.number()),
  password_usuario: yup.string().when('$isEdit', {
    is: false,
    then: yup.string().min(6, 'La contraseña debe tener al menos 6 caracteres').required('La contraseña es requerida'),
    otherwise: yup.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  }),
});
