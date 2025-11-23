import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { prestamoService } from '../services/prestamoService';
import { empenoService } from '../services/empenoService';
import FormField from '../components/ui/FormField';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorMessage from '../components/ui/ErrorMessage';
import toast from 'react-hot-toast';

const schema = yup.object({
  id_empeno_fk: yup.number().required('El empeño es requerido'),
  monto_prestamo: yup.number().positive('El monto debe ser positivo').required('El monto es requerido'),
  meses: yup.number().integer().positive('Los meses deben ser un número positivo').required('Los meses son requeridos'),
  estado: yup.string().oneOf(['pendiente', 'pagado', 'vencido']).required('El estado es requerido'),
});

const PrestamoForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState(null);
  const [empenosDisponibles, setEmpenosDisponibles] = useState([]);

  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      id_empeno_fk: '',
      monto_prestamo: '',
      meses: '',
      estado: 'pendiente',
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Cargar todos los empeños
        const responseEmpenos = await empenoService.getEmpenos();
        setEmpenosDisponibles(responseEmpenos.data);

        if (isEdit && id) {
          const responsePrestamo = await prestamoService.getPrestamoById(id);
          const prestamo = responsePrestamo.data;
          reset({
            id_empeno_fk: prestamo.id_empeno_fk,
            monto_prestamo: prestamo.monto_prestamo,
            meses: '', // No editable en edición
            estado: prestamo.estado,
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
      if (isEdit) {
        // Solo actualizar monto, interés y estado
        const updateData = {
          monto_prestamo: data.monto_prestamo,
          estado: data.estado,
        };
        await prestamoService.updatePrestamo(id, updateData);
        toast.success('Préstamo actualizado correctamente');
      } else {
        await prestamoService.createPrestamo(data);
        toast.success('Préstamo creado correctamente');
      }
      navigate('/prestamos');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al guardar préstamo');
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 p-6">
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg p-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
            {isEdit ? 'Editar Préstamo' : 'Crear Préstamo'}
          </h1>
          <p className="text-gray-600 mt-2 text-lg">
            {isEdit ? 'Modifica los datos del préstamo' : 'Ingresa los datos del nuevo préstamo'}
          </p>
        </div>

        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
          {!isEdit && (
            <div className="bg-gray-50 rounded-lg p-6 shadow-sm border border-gray-200">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Empeño <span className="text-red-500">*</span>
              </label>
              <select
                {...register('id_empeno_fk')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm hover:shadow-md"
              >
                <option value="">Selecciona un empeño</option>
                {empenosDisponibles.map((empeno) => (
                  <option key={empeno.id_empeno_pk} value={empeno.id_empeno_pk}>
                    ID {empeno.id_empeno_pk} - {empeno.usuario.nombre_usuario} - {formatCurrency(empeno.valor_total)}
                  </option>
                ))}
              </select>
              {errors.id_empeno_fk && <p className="mt-2 text-sm text-red-600 font-medium animate-pulse">{errors.id_empeno_fk.message}</p>}
            </div>
          )}

          <div className="bg-gray-50 rounded-lg p-6 shadow-sm border border-gray-200">
            <FormField
              label="Monto del Préstamo"
              type="number"
              name="monto_prestamo"
              placeholder="Ingrese el monto"
              register={register}
              errors={errors}
              required
            />
          </div>


          {!isEdit && (
            <div className="bg-gray-50 rounded-lg p-6 shadow-sm border border-gray-200">
              <FormField
                label="Número de Meses"
                type="number"
                name="meses"
                placeholder="Ingrese el número de meses"
                register={register}
                errors={errors}
                required
              />
            </div>
          )}

          <div className="bg-gray-50 rounded-lg p-6 shadow-sm border border-gray-200">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Estado <span className="text-red-500">*</span>
            </label>
            <select
              {...register('estado')}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm hover:shadow-md"
            >
              <option value="pendiente">Pendiente</option>
              <option value="pagado">Pagado</option>
              <option value="vencido">Vencido</option>
            </select>
            {errors.estado && <p className="mt-2 text-sm text-red-600 font-medium animate-pulse">{errors.estado.message}</p>}
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              variant="primary"
              disabled={loading}
              className="px-8 py-3 transition-all duration-300 hover:shadow-lg hover:scale-105"
            >
              {isEdit ? 'Actualizar Préstamo' : 'Crear Préstamo'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PrestamoForm;