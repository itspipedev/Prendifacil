import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { permissionService } from '../services/permissionService';
import FormField from '../../../components/ui/FormField.jsx';
import Button from '../../../components/ui/Button.jsx';
import LoadingSpinner from '../../../components/ui/LoadingSpinner.jsx';
import ErrorMessage from '../../../components/ui/ErrorMessage.jsx';
import toast from 'react-hot-toast';

const schema = yup.object({
  nombre_permiso: yup.string().min(2, 'El nombre debe tener al menos 2 caracteres').required('El nombre es requerido').test('unique-nombre', 'Este permiso ya existe', async function(value) {
    if (!value) return true;
    try {
      const response = await permissionService.getPermissions({ nombre: value });
      const permissions = response.data.permisos || response.data;
      const isEdit = this.options.context?.isEdit;
      const id = this.options.context?.id;
      if (isEdit && id) {
        return permissions.filter(p => p.id_permiso_pk != id).length === 0;
      } else {
        return permissions.length === 0;
      }
    } catch (err) {
      console.error('Error verificando duplicado nombre:', err);
      return true;
    }
  }),
  descripcion: yup.string(),
});

const PermissionForm = ({ permissionId, onSuccess, isModal = false }) => {
  const { id: paramId } = useParams();
  const navigate = useNavigate();
  const id = permissionId || paramId;
  const isEdit = !!id;
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState(null);

  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      nombre_permiso: '',
      descripcion: '',
    },
    context: { isEdit, id },
  });

  useEffect(() => {
    if (isEdit && id) {
      const fetchPermission = async () => {
        try {
          const response = await permissionService.getPermissionById(id);
          const permission = response.data;
          reset({
            nombre_permiso: permission.nombre_permiso || '',
            descripcion: permission.descripcion || '',
          });
        } catch (err) {
          setError(err.response?.data?.message || 'Error al cargar permiso');
        } finally {
          setLoading(false);
        }
      };
      fetchPermission();
    } else {
      setLoading(false);
    }
  }, [id, isEdit, reset]);

  const onFormSubmit = async (data) => {
    try {
      setLoading(true);
      if (isEdit) {
        await permissionService.updatePermission(id, data);
        toast.success('Permiso actualizado correctamente');
      } else {
        await permissionService.createPermission(data);
        toast.success('Permiso creado correctamente');
      }
      
      if (isModal && onSuccess) {
        onSuccess();
      } else {
        navigate('/permisos');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al guardar permiso');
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
          label="Nombre del Permiso"
          name="nombre_permiso"
          placeholder="Ingrese el nombre del permiso"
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
      </div>

      <div className="pt-6 border-t border-gray-200">
        <Button
          type="submit"
          variant="primary"
          disabled={loading}
          className="w-full md:w-auto px-8 py-3 transition-all duration-300 hover:scale-105 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Guardando...' : (isEdit ? 'Actualizar Permiso' : 'Crear Permiso')}
        </Button>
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
              {isEdit ? 'Editar Permiso' : 'Crear Permiso'}
            </h1>
            <p className="text-gray-600 mt-2 text-lg">
              {isEdit ? 'Modifica los datos del permiso existente' : 'Ingresa los datos para crear un nuevo permiso'}
            </p>
          </div>
          {content}
        </div>
      </div>
    </div>
  );
};

export default PermissionForm;