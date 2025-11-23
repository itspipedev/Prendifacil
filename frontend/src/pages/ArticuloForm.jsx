import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { articuloService } from '../services/articuloService';
import { empenoService } from '../services/empenoService';
import FormField from '../components/ui/FormField';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorMessage from '../components/ui/ErrorMessage';
import toast from 'react-hot-toast';

const schema = yup.object({
  nombre_articulo: yup.string().min(2, 'El nombre debe tener al menos 2 caracteres').required('El nombre del artículo es requerido'),
  tipo_articulo: yup.string().min(2, 'El tipo debe tener al menos 2 caracteres').oneOf(['oro', 'plata', 'electrónicos', 'joyas', 'vehículos'], 'Tipo de artículo no válido').required('El tipo de artículo es requerido'),
  valor_estimado: yup.number().positive('El valor estimado debe ser mayor a 0').required('El valor estimado es requerido'),
  estado: yup.string().oneOf(['empeñado', 'retirado', 'disponible']).required('El estado es requerido'),
  id_empeno_fk: yup.number().nullable(),
});

const ArticuloForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState(null);
  const [empenosDisponibles, setEmpenosDisponibles] = useState([]);

  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      nombre_articulo: '',
      tipo_articulo: '',
      valor_estimado: '',
      estado: 'empeñado',
      id_empeno_fk: '',
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Cargar empeños disponibles
        const responseEmpenos = await empenoService.getEmpenosDisponibles();
        setEmpenosDisponibles(responseEmpenos.data);

        if (isEdit && id) {
          const responseArticulo = await articuloService.getArticuloById(id);
          const articulo = responseArticulo.data;
          reset({
            nombre_articulo: articulo.nombre_articulo,
            tipo_articulo: articulo.tipo_articulo,
            valor_estimado: articulo.valor_estimado,
            estado: articulo.estado,
            id_empeno_fk: articulo.id_empeno_fk || '',
          });
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Error al cargar datos');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, isEdit, reset]);

  const onFormSubmit = async (data) => {
    try {
      setLoading(true);
      const submitData = {
        ...data,
        id_empeno_fk: data.id_empeno_fk || null,
      };

      if (isEdit) {
        await articuloService.updateArticulo(id, submitData);
        toast.success('Artículo actualizado correctamente');
      } else {
        await articuloService.createArticulo(submitData);
        toast.success('Artículo creado correctamente');
      }
      navigate('/articulos');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al guardar artículo');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-100 p-6">
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-xl shadow-lg">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">
              {isEdit ? 'Editar Artículo' : 'Crear Artículo'}
            </h1>
            <p className="text-blue-100 mt-2">
              {isEdit ? 'Modifica los datos del artículo' : 'Ingresa los datos del nuevo artículo'}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
          <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
            <FormField
              label="Nombre del Artículo"
              type="text"
              name="nombre_articulo"
              placeholder="Ingrese el nombre del artículo"
              register={register}
              errors={errors}
              required
            />

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Tipo de Artículo <span className="text-red-500">*</span>
              </label>
              <select
                {...register('tipo_articulo')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm hover:shadow-md transition-all duration-200"
              >
                <option value="">Seleccione un tipo</option>
                <option value="oro">Oro</option>
                <option value="plata">Plata</option>
                <option value="electrónicos">Electrónicos</option>
                <option value="joyas">Joyas</option>
                <option value="vehículos">Vehículos</option>
              </select>
              {errors.tipo_articulo && (
                <p className="text-sm text-red-600 flex items-center gap-1">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {errors.tipo_articulo.message}
                </p>
              )}
            </div>

            <FormField
              label="Valor Estimado"
              type="number"
              name="valor_estimado"
              placeholder="Ingrese el valor estimado"
              register={register}
              errors={errors}
              required
            />

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Estado <span className="text-red-500">*</span>
              </label>
              <select
                {...register('estado')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm hover:shadow-md transition-all duration-200"
              >
                <option value="empeñado">Empeñado</option>
                <option value="retirado">Retirado</option>
                <option value="disponible">Disponible</option>
              </select>
              {errors.estado && (
                <p className="text-sm text-red-600 flex items-center gap-1">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {errors.estado.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Empeño (Opcional)
              </label>
              <select
                {...register('id_empeno_fk')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm hover:shadow-md transition-all duration-200"
              >
                <option value="">Sin empeño asociado</option>
                {empenosDisponibles.map((empeno) => (
                  <option key={empeno.id_empeno_pk} value={empeno.id_empeno_pk}>
                    ID {empeno.id_empeno_pk} - {empeno.usuario.nombre_usuario} - {formatCurrency(empeno.valor_total)}
                  </option>
                ))}
              </select>
              {errors.id_empeno_fk && (
                <p className="text-sm text-red-600 flex items-center gap-1">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {errors.id_empeno_fk.message}
                </p>
              )}
            </div>

            <div className="pt-4">
              <Button
                type="submit"
                variant="primary"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                {isEdit ? 'Actualizar Artículo' : 'Crear Artículo'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ArticuloForm;