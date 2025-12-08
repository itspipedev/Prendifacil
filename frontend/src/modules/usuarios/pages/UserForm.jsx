import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { userService } from '../services/userService';
import { usuarioSchema } from '../models/schemas/usuario.schema';
import FormField from '../../../components/ui/FormField.jsx';
import Button from '../../../components/ui/Button.jsx';
import LoadingSpinner from '../../../components/ui/LoadingSpinner.jsx';
import ErrorMessage from '../../../components/ui/ErrorMessage.jsx';
import toast from 'react-hot-toast';

const UserForm = ({ userId, onSuccess, onCancel, isModal = false, initialMode = 'edit' }) => {
  const { id: paramId } = useParams();
  const navigate = useNavigate();
  const id = userId || paramId;
  const isEdit = !!id;
  
  // State for View/Edit mode
  const [isReadOnly, setIsReadOnly] = useState(initialMode === 'view');
  
  const [selectedRol, setSelectedRol] = useState(null);
  const [availableRoles, setAvailableRoles] = useState([]);
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [availablePermissions, setAvailablePermissions] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState(null);

  const { register, handleSubmit, formState: { errors }, setValue, reset } = useForm({
    resolver: yupResolver(usuarioSchema),
    defaultValues: {
      nombre_usuario: '',
      identificacion: '',
      correo_usuario: '',
      telefono_usuario: '',
      direccion_usuario: '',
      estado: 'activo',
      password_usuario: '',
      rol: null,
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
          // Use admin endpoint to bypass ABAC ownership check if user has permissions
          const response = await userService.getAdminUserById(id);
          const user = response.data;
          
          // Wait for roles and permissions to be loaded before mapping
          const rolesPromise = userService.getRoles();
          const permissionsPromise = userService.getPermissions();
          
          const [rolesResponse, permissionsResponse] = await Promise.all([rolesPromise, permissionsPromise]);
          const loadedRoles = rolesResponse.data;
          const loadedPermissions = permissionsResponse.data.permisos || permissionsResponse.data;
          
          // Map role name to ID (single role)
          const rolId = user.roles && user.roles.length > 0
            ? loadedRoles.find(r => r.nombre_rol === user.roles[0])?.id_rol_pk
            : null;
          
          // Map permission names to IDs
          const permissionIds = user.permissions 
            ? user.permissions
                .map(permName => loadedPermissions.find(p => p.nombre_permiso === permName)?.id_permiso_pk)
                .filter(id => id !== undefined)
            : [];
          
          setSelectedRol(rolId);
          setSelectedPermissions(permissionIds);
          reset({
            nombre_usuario: user.nombre_usuario || '',
            identificacion: user.identificacion || '',
            correo_usuario: user.correo_usuario || '',
            telefono_usuario: user.telefono_usuario || '',
            direccion_usuario: user.direccion_usuario || '',
            estado: user.estado || 'activo',
            password_usuario: '',
            rol: rolId,
            permisos: permissionIds,
          });
        } catch (err) {
          console.error('Error fetching user:', err);
          const errorMsg = err.response?.data?.msg || err.response?.data?.error || err.response?.data?.message || 'Error al cargar usuario';
          setError(errorMsg);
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
    if (isReadOnly) return;
    setSelectedRol(roleId);
    setValue('rol', roleId);
  };

  const handlePermissionChange = (permissionId) => {
    if (isReadOnly) return;
    const newPermissions = selectedPermissions.includes(permissionId)
      ? selectedPermissions.filter(id => id !== permissionId)
      : [...selectedPermissions, permissionId];
    setSelectedPermissions(newPermissions);
    setValue('permisos', newPermissions);
  };

  const onFormSubmit = async (data) => {
    try {
      setLoading(true);
      const userData = { ...data, roles: selectedRol ? [selectedRol] : [], permisos: selectedPermissions };
      if (isEdit) {
        // Use admin endpoint
        await userService.updateAdminUser(id, userData);
        toast.success('Usuario actualizado correctamente');
        setIsReadOnly(true); // Switch back to read-only after save
      } else {
        // Use admin endpoint
        await userService.createAdminUser(userData);
        toast.success('Usuario creado correctamente');
      }
      
      if (onSuccess) {
        onSuccess();
      } else if (!isModal) {
        navigate('/usuarios');
      }
    } catch (err) {
      console.error('Error saving user:', err);
      const errorMsg = err.response?.data?.msg || err.response?.data?.error || err.response?.data?.message || 'Error al guardar usuario';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  const content = (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormField
          label="Nombre"
          name="nombre_usuario"
          placeholder="Ingrese el nombre completo"
          register={register}
          errors={errors}
          required
          disabled={isReadOnly}
          className={`transition-all duration-300 focus-within:shadow-md ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : ''}`}
        />

        <FormField
          label="Identificación"
          name="identificacion"
          placeholder="Ingrese la identificación"
          register={register}
          errors={errors}
          required
          disabled={isReadOnly}
          className={`transition-all duration-300 focus-within:shadow-md ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : ''}`}
        />

        <FormField
          label="Correo"
          type="email"
          name="correo_usuario"
          placeholder="Ingrese el correo electrónico"
          register={register}
          errors={errors}
          required
          disabled={isReadOnly}
          className={`transition-all duration-300 focus-within:shadow-md ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : ''}`}
        />

        <FormField
          label="Teléfono"
          name="telefono_usuario"
          placeholder="Ingrese el número de teléfono"
          register={register}
          errors={errors}
          disabled={isReadOnly}
          className={`transition-all duration-300 focus-within:shadow-md ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : ''}`}
        />

        <FormField
          label="Dirección"
          name="direccion_usuario"
          placeholder="Ingrese la dirección completa"
          register={register}
          errors={errors}
          disabled={isReadOnly}
          className={`md:col-span-2 transition-all duration-300 focus-within:shadow-md ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : ''}`}
        />

        <div className="space-y-2">
          <label className="block text-sm font-semibold text-gray-700">
            Estado <span className="text-red-500">*</span>
          </label>
          <select
            {...register('estado')}
            disabled={isReadOnly}
            className={`w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 hover:border-gray-400 shadow-sm ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : ''}`}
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
            Rol <span className="text-red-500">*</span>
          </label>
          <div className="space-y-3">
            {availableRoles.map(role => (
              <label key={role.id_rol_pk} className={`flex items-center p-3 bg-gray-50 rounded-lg transition-all duration-300 ${isReadOnly ? 'opacity-70 cursor-not-allowed' : 'hover:bg-gray-100 cursor-pointer'}`}>
                <input
                  type="radio"
                  name="rol"
                  checked={selectedRol === role.id_rol_pk}
                  onChange={() => handleRoleChange(role.id_rol_pk)}
                  disabled={isReadOnly}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500 focus:ring-2 disabled:opacity-50"
                />
                <span className="ml-3 text-gray-700 font-medium">{role.nombre_rol}</span>
                {role.descripcion && (
                  <span className="ml-2 text-sm text-gray-500">({role.descripcion})</span>
                )}
              </label>
            ))}
          </div>
          {errors.rol && (
            <p className="mt-1 text-sm text-red-600 animate-pulse">{errors.rol.message}</p>
          )}
        </div>

        <div className="space-y-4">
          <label className="block text-sm font-semibold text-gray-700">
            Permisos Extra
          </label>
          <div className="space-y-3">
            {availablePermissions.map(permission => (
              <label key={permission.id_permiso_pk} className={`flex items-center p-3 bg-gray-50 rounded-lg transition-all duration-300 ${isReadOnly ? 'opacity-70 cursor-not-allowed' : 'hover:bg-gray-100 cursor-pointer'}`}>
                <input
                  type="checkbox"
                  checked={selectedPermissions.includes(permission.id_permiso_pk)}
                  onChange={() => handlePermissionChange(permission.id_permiso_pk)}
                  disabled={isReadOnly}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 disabled:opacity-50"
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

      {!isReadOnly && (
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
      )}

      <div className="pt-6 border-t border-gray-200 flex justify-end space-x-3">
        {isReadOnly ? (
          <>
            {isModal && onCancel && (
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                className="w-full md:w-auto px-8 py-3"
              >
                Cerrar
              </Button>
            )}
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsReadOnly(false)}
              className="w-full md:w-auto px-8 py-3"
            >
              Editar Usuario
            </Button>
          </>
        ) : (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                if (isEdit) {
                  setIsReadOnly(true);
                  // Reset form to initial values if needed, or keep as is. 
                  // Ideally we should reset to original values if cancelling edit.
                  // For now, just switching mode.
                } else if (onCancel) {
                  onCancel();
                }
              }}
              className="w-full md:w-auto px-8 py-3"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={loading}
              className="w-full md:w-auto px-8 py-3 transition-all duration-300 hover:scale-105 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Guardando...' : (isEdit ? 'Guardar Cambios' : 'Crear Usuario')}
            </Button>
          </>
        )}
      </div>
    </form>
  );

  if (isModal) return content;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
          <div className="mb-8">
            <h1 className="text-4xl font-extrabold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
              {isEdit ? (isReadOnly ? 'Detalles del Usuario' : 'Editar Usuario') : 'Crear Usuario'}
            </h1>
            <p className="text-gray-600 mt-2 text-lg">
              {isEdit 
                ? (isReadOnly ? 'Información detallada del usuario' : 'Modifica los datos del usuario existente') 
                : 'Ingresa los datos para crear un nuevo usuario'}
            </p>
          </div>
          {content}
        </div>
      </div>
    </div>
  );
};

export default UserForm;