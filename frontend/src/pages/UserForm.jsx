import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { userService } from '../services/userService';
import FormField from '../components/ui/FormField';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorMessage from '../components/ui/ErrorMessage';
import toast from 'react-hot-toast';

const schema = yup.object({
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

const UserForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [availableRoles, setAvailableRoles] = useState([]);
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [availablePermissions, setAvailablePermissions] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState(null);

  const { register, handleSubmit, formState: { errors }, setValue, reset } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      nombre_usuario: '',
      identificacion: '',
      correo_usuario: '',
      telefono_usuario: '',
      direccion_usuario: '',
      estado: 'activo',
      password_usuario: '',
      roles: [],
      permisos: [],
    },
    context: { isEdit, id },
  });

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const response = await userService.getRoles();
        setAvailableRoles(response.data);
      } catch (err) {
        console.error('Error al cargar roles:', err);
      }
    };

    const fetchPermissions = async () => {
      try {
        const response = await userService.getPermissions();
        setAvailablePermissions(response.data.permisos || response.data);
      } catch (err) {
        console.error('Error al cargar permisos:', err);
      }
    };

    fetchRoles();
    fetchPermissions();

    if (isEdit && id) {
      const fetchUser = async () => {
        try {
          const response = await userService.getUserPermissions(id);
          const user = response.data;
          setSelectedRoles(user.roles ? user.roles.map(r => r.id_rol_fk) : []);
          setSelectedPermissions(user.permissions ? user.permissions.map(p => p.id_permiso_fk) : []);
          reset({
            nombre_usuario: user.nombre_usuario || '',
            identificacion: user.identificacion || '',
            correo_usuario: user.correo_usuario || '',
            telefono_usuario: user.telefono_usuario || '',
            direccion_usuario: user.direccion_usuario || '',
            estado: user.estado || 'activo',
            password_usuario: '',
            roles: user.roles ? user.roles.map(r => r.id_rol_fk) : [],
            permisos: user.permissions ? user.permissions.map(p => p.id_permiso_fk) : [],
          });
        } catch (err) {
          setError(err.response?.data?.message || 'Error al cargar usuario');
        } finally {
          setLoading(false);
        }
      };
      fetchUser();
    } else {
      setLoading(false);
    }
  }, [id, isEdit, reset]);

  const handleRoleChange = (roleId) => {
    const newRoles = selectedRoles.includes(roleId)
      ? selectedRoles.filter(id => id !== roleId)
      : [...selectedRoles, roleId];
    setSelectedRoles(newRoles);
    setValue('roles', newRoles);
  };

  const handlePermissionChange = (permissionId) => {
    const newPermissions = selectedPermissions.includes(permissionId)
      ? selectedPermissions.filter(id => id !== permissionId)
      : [...selectedPermissions, permissionId];
    setSelectedPermissions(newPermissions);
    setValue('permisos', newPermissions);
  };

  const onFormSubmit = async (data) => {
    try {
      setLoading(true);
      const userData = { ...data, roles: selectedRoles, permisos: selectedPermissions };
      if (isEdit) {
        await userService.updateUser(id, userData);
        toast.success('Usuario actualizado correctamente');
      } else {
        await userService.createUser(userData);
        toast.success('Usuario creado correctamente');
      }
      navigate('/usuarios');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al guardar usuario');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
          <div className="mb-8">
            <h1 className="text-4xl font-extrabold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
              {isEdit ? 'Editar Usuario' : 'Crear Usuario'}
            </h1>
            <p className="text-gray-600 mt-2 text-lg">
              {isEdit ? 'Modifica los datos del usuario existente' : 'Ingresa los datos para crear un nuevo usuario'}
            </p>
          </div>

          <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                label="Nombre"
                name="nombre_usuario"
                placeholder="Ingrese el nombre completo"
                register={register}
                errors={errors}
                required
                className="transition-all duration-300 focus-within:shadow-md"
              />

              <FormField
                label="Identificación"
                name="identificacion"
                placeholder="Ingrese la identificación"
                register={register}
                errors={errors}
                required
                className="transition-all duration-300 focus-within:shadow-md"
              />

              <FormField
                label="Correo"
                type="email"
                name="correo_usuario"
                placeholder="Ingrese el correo electrónico"
                register={register}
                errors={errors}
                required
                className="transition-all duration-300 focus-within:shadow-md"
              />

              <FormField
                label="Teléfono"
                name="telefono_usuario"
                placeholder="Ingrese el número de teléfono"
                register={register}
                errors={errors}
                className="transition-all duration-300 focus-within:shadow-md"
              />

              <FormField
                label="Dirección"
                name="direccion_usuario"
                placeholder="Ingrese la dirección completa"
                register={register}
                errors={errors}
                className="md:col-span-2 transition-all duration-300 focus-within:shadow-md"
              />

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700">
                  Estado <span className="text-red-500">*</span>
                </label>
                <select
                  {...register('estado')}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 hover:border-gray-400 shadow-sm"
                >
                  <option value="activo">Activo</option>
                  <option value="inactivo">Inactivo</option>
                  <option value="suspendido">Suspendido</option>
                </select>
                {errors.estado && (
                  <p className="mt-1 text-sm text-red-600 animate-pulse">{errors.estado.message}</p>
                )}
              </div>

              <div className="space-y-4">
                <label className="block text-sm font-semibold text-gray-700">
                  Roles <span className="text-red-500">*</span>
                </label>
                <div className="space-y-3">
                  {availableRoles.map(role => (
                    <label key={role.id_rol_pk} className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-all duration-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedRoles.includes(role.id_rol_pk)}
                        onChange={() => handleRoleChange(role.id_rol_pk)}
                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                      />
                      <span className="ml-3 text-gray-700 font-medium">{role.nombre_rol}</span>
                      {role.descripcion && (
                        <span className="ml-2 text-sm text-gray-500">({role.descripcion})</span>
                      )}
                    </label>
                  ))}
                </div>
                {errors.roles && (
                  <p className="mt-1 text-sm text-red-600 animate-pulse">{errors.roles.message}</p>
                )}
              </div>

              <div className="space-y-4">
                <label className="block text-sm font-semibold text-gray-700">
                  Permisos Extra
                </label>
                <div className="space-y-3">
                  {availablePermissions.map(permission => (
                    <label key={permission.id_permiso_pk} className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-all duration-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedPermissions.includes(permission.id_permiso_pk)}
                        onChange={() => handlePermissionChange(permission.id_permiso_pk)}
                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                      />
                      <span className="ml-3 text-gray-700 font-medium">{permission.nombre_permiso}</span>
                      {permission.descripcion && (
                        <span className="ml-2 text-sm text-gray-500">({permission.descripcion})</span>
                      )}
                    </label>
                  ))}
                </div>
                {errors.permisos && (
                  <p className="mt-1 text-sm text-red-600 animate-pulse">{errors.permisos.message}</p>
                )}
              </div>
            </div>

            <FormField
              label="Contraseña"
              type="password"
              name="password_usuario"
              placeholder={isEdit ? "Dejar vacío para mantener la contraseña actual" : "Ingrese una contraseña segura"}
              register={register}
              errors={errors}
              required={!isEdit}
              className="transition-all duration-300 focus-within:shadow-md"
            />

            <div className="pt-6 border-t border-gray-200">
              <Button
                type="submit"
                variant="primary"
                disabled={loading}
                className="w-full md:w-auto px-8 py-3 transition-all duration-300 hover:scale-105 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Guardando...' : (isEdit ? 'Actualizar Usuario' : 'Crear Usuario')}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UserForm;