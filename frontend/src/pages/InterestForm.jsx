import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { interestService } from '../services/interestService';
import { empenoService } from '../services/empenoService';
import FormField from '../components/ui/FormField';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorMessage from '../components/ui/ErrorMessage';
import toast from 'react-hot-toast';

const schema = yup.object({
  id_empeno_fk: yup.number().required('El empeño es requerido'),
  mes_interes: yup.string().required('El mes de interés es requerido'),
  valor_interes: yup.number().positive('El valor del interés debe ser mayor a 0').required('El valor del interés es requerido'),
  estado: yup.string().oneOf(['generado', 'pendiente', 'pagado'], 'Estado no válido').required('El estado es requerido'),
});

const InterestForm = () => {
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
      mes_interes: '',
      valor_interes: '',
      estado: 'generado',
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Cargar empeños disponibles (activos)
        const responseEmpenos = await empenoService.getEmpenos();
        setEmpenosDisponibles(responseEmpenos.data);

        if (isEdit && id) {
          const responseInterest = await interestService.getInterestById(id);
          const interest = responseInterest.data;
          reset({
            id_empeno_fk: interest.id_empeno_fk,
            mes_interes: interest.mes_interes,
            valor_interes: interest.valor_interes,
            estado: interest.estado,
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
        id_empeno_fk: Number(data.id_empeno_fk),
        valor_interes: parseFloat(data.valor_interes),
      };

      if (isEdit) {
        await interestService.updateInterest(id, submitData);
        toast.success('Interés actualizado correctamente');
      } else {
        await interestService.createInterest(submitData);
        toast.success('Interés creado correctamente');
      }
      navigate('/intereses');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al guardar interés');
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
              {isEdit ? 'Editar Interés' : 'Crear Interés'}
            </h1>
            <p className="text-blue-100 mt-2">
              {isEdit ? 'Modifica los datos del interés' : 'Ingresa los datos del nuevo interés'}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
          <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Empeño <span className="text-red-500">*</span>
              </label>
              <select
                {...register('id_empeno_fk')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm hover:shadow-md transition-all duration-200"
              >
                <option value="">Seleccione un empeño</option>
                {empenosDisponibles.map((empeno) => (
                  <option key={empeno.id_empeno_pk} value={empeno.id_empeno_pk}>
                    ID {empeno.id_empeno_pk} - {empeno.usuario?.nombre_usuario} - {formatCurrency(empeno.valor_total)}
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

            <FormField
              label="Mes de Interés"
              type="month"
              name="mes_interes"
              placeholder="Seleccione el mes"
              register={register}
              errors={errors}
              required
            />

            <FormField
              label="Valor del Interés"
              type="number"
              name="valor_interes"
              placeholder="Ingrese el valor del interés"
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
                <option value="generado">Generado</option>
                <option value="pendiente">Pendiente</option>
                <option value="pagado">Pagado</option>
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

            <div className="pt-4">
              <Button
                type="submit"
                variant="primary"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                {isEdit ? 'Actualizar Interés' : 'Crear Interés'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default InterestForm;