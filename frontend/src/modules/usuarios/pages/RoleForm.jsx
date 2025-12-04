import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { roleService } from '../services/roleService';
import { permissionService } from '../services/permissionService';
import FormField from '../../../components/ui/FormField.jsx';
import Button from '../../../components/ui/Button.jsx';
import LoadingSpinner from '../../../components/ui/LoadingSpinner.jsx';
import ErrorMessage from '../../../components/ui/ErrorMessage.jsx';
import toast from 'react-hot-toast';

const schema = yup.object({
  nombre_rol: yup.string().min(2, 'El nombre debe tener al menos 2 caracteres').required('El nombre es requerido').test('unique-nombre', 'Este rol ya existe', async function(value) {
    if (!value) return true;
    try {
      const response = await roleService.getRoles({ nombre: value });
      const roles = response.data.roles || response.data;
      const isEdit = this.options.context?.isEdit;
      const id = this.options.context?.id;
      if (isEdit && id) {
        return roles.filter(r => r.id_rol_pk != id).length === 0;
      } else {
        return roles.length === 0;
      }
    } catch (err) {
      console.error('Error verificando duplicado nombre:', err);
      return true;
    }
  }),
  descripcion: yup.string(),
  permisos: yup.array().of(yup.number()),
});

const RoleForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [availablePermissions, setAvailablePermissions] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState(null);

  const { register, handleSubmit, formState: { errors }, setValue, reset } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      nombre_rol: '',
      descripcion: '',
      permisos: [],
    },
    context: { isEdit, id },
  });

  useEffect(() => {
    const fetchPermissions = async () => {
      try {
        const response = await permissionService.getPermissions({ page: 1, limit: 1000 }); // Get all permissions
        setAvailablePermissions(response.data.permisos || response.data);
      } catch (err) {
        console.error('Error al cargar permisos:', err);
      }
    };

    fetchPermissions();

    if (isEdit && id) {
      const fetchRole = async () => {
        try {
          const response = await roleService.getRoleById(id);
          const role = response.data;
          setSelectedPermissions(role.permisos ? role.permisos.map(p => p.permiso.id_permiso_pk) : []);
          reset({
            nombre_rol: role.nombre_rol || '',
            descripcion: role.descripcion || '',
            permisos: role.permisos ? role.permisos.map(p => p.permiso.id_permiso_pk) : [],
          });
        } catch (err) {
          setError(err.response?.data?.message || 'Error al cargar rol');
        } finally {
          setLoading(false);
        }
      };
      fetchRole();
    } else {
      setLoading(false);
    }
  }, [id, isEdit, reset]);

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
      const roleData = { ...data, permisos: selectedPermissions };
      if (isEdit) {
        await roleService.updateRole(id, roleData);
        toast.success('Rol actualizado correctamente');
      } else {
        await roleService.createRole(roleData);
        toast.success('Rol creado correctamente');
      }
      navigate('/roles');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al guardar rol');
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
              {isEdit ? 'Editar Rol' : 'Crear Rol'}
            </h1>
            <p className="text-gray-600 mt-2 text-lg">
              {isEdit ? 'Modifica los datos del rol existente' : 'Ingresa los datos para crear un nuevo rol'}
            </p>
          </div>

          <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                label="Nombre del Rol"
                name="nombre_rol"
                placeholder="Ingrese el nombre del rol"
                register={register}
                errors={errors}
                required
                className="transition-all duration-300 focus-within:shadow-md"
              />

              <FormField
                label="Descripción"
                name="descripcion"
                placeholder="Ingrese una descripción opcional"
                register={register}
                errors={errors}
                className="transition-all duration-300 focus-within:shadow-md"
              />

              <div className="md:col-span-2 space-y-4">
                <label className="block text-sm font-semibold text-gray-700">
                  Permisos
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto">
                  {availablePermissions.map(permission => (
                    <label key={permission.id_permiso_pk} className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-all duration-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedPermissions.includes(permission.id_permiso_pk)}
                        onChange={() => handlePermissionChange(permission.id_permiso_pk)}
                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                      />
                      <div className="ml-3">
                        <span className="text-gray-700 font-medium">{permission.nombre_permiso}</span>
                        {permission.descripcion && (
                          <span className="block text-sm text-gray-500">{permission.descripcion}</span>
                        )}
                      </div>
                    </label>
                  ))}
                </div>
                {errors.permisos && (
                  <p className="mt-1 text-sm text-red-600 animate-pulse">{errors.permisos.message}</p>
                )}
              </div>
            </div>

            <div className="pt-6 border-t border-gray-200">
              <Button
                type="submit"
                variant="primary"
                disabled={loading}
                className="w-full md:w-auto px-8 py-3 transition-all duration-300 hover:scale-105 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Guardando...' : (isEdit ? 'Actualizar Rol' : 'Crear Rol')}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RoleForm;