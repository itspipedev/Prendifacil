import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { empenoService } from '../services/empenoService';
import { useAuth } from '../../../contexts/AuthContext';
import { empenoSchema } from '../models/schemas/empeno.schema';
import Button from '../../../components/ui/Button.jsx';
import LoadingSpinner from '../../../components/ui/LoadingSpinner.jsx';
import ErrorMessage from '../../../components/ui/ErrorMessage.jsx';
import UserSelector from '../components/widgets/UserSelector';
import ArticuloInput from '../components/widgets/ArticuloInput';
import EmpenoSummary from '../components/widgets/EmpenoSummary';
import toast from 'react-hot-toast';

const EmpenoForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isEdit = !!id;
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState(null);
  const [articulos, setArticulos] = useState([{ nombre_articulo: '', tipo_articulo: '', valor_estimado: '' }]);
  const [valorTotal, setValorTotal] = useState(0);
  const [mesesDuracion, setMesesDuracion] = useState(6);

  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm({
    resolver: yupResolver(empenoSchema),
    defaultValues: {
      id_usuario_fk: '',
      estado: 'activo',
      articulos: articulos,
      meses_duracion: 6,
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (isEdit && id) {
           const responseEmpeno = await empenoService.getEmpenoById(id);
           const empeno = responseEmpeno.data;
           setArticulos(empeno.articulos || []);
           setValorTotal(empeno.valor_total || 0);
           setMesesDuracion(6);

           reset({
             id_usuario_fk: empeno.id_usuario_fk,
             estado: empeno.estado,
             articulos: empeno.articulos || [],
             meses_duracion: 6,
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

  useEffect(() => {
    const total = articulos.reduce((sum, articulo) => sum + (parseFloat(articulo.valor_estimado) || 0), 0);
    setValorTotal(total);
    setValue('articulos', articulos);
  }, [articulos, setValue]);

  // Avalúo total se calcula automáticamente desde los artículos

  const onFormSubmit = async (data) => {
    if (articulos.length === 0) {
      toast.error('Debe agregar al menos un artículo');
      return;
    }

    for (let i = 0; i < articulos.length; i++) {
      const art = articulos[i];
      if (!art.nombre_articulo.trim() || !art.tipo_articulo) {
        toast.error(`El artículo ${i + 1} debe tener nombre y tipo`);
        return;
      }
    }

    try {
      setLoading(true);
      const formData = {
        ...data,
        articulos,
        meses_duracion: mesesDuracion,
      };

      if (isEdit) {
        await empenoService.updateEmpeno(id, formData);
        toast.success('Empeño actualizado correctamente');
      } else {
        await empenoService.createEmpeno(formData);
        toast.success('Empeño creado correctamente');
      }
      navigate('/empenos');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al guardar empeño');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-50 p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-gray-600">
            {isEdit ? 'Editar Empeño' : 'Crear Empeño'}
          </h1>
          <p className="text-gray-600 mt-2">
            {isEdit ? 'Modifica los datos del empeño' : 'Ingresa los datos del nuevo empeño'}
          </p>
        </div>

        <div className="bg-white shadow-xl rounded-xl p-8 border border-gray-100">
          <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-8">
            <div className="space-y-6">
              <UserSelector 
                register={register} 
                errors={errors} 
                setValue={setValue} 
                defaultUserId={user.id}
              />

              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">
                  Estado <span className="text-red-500">*</span>
                </label>
                <select
                  {...register('estado')}
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all duration-200 bg-white shadow-sm ${
                    errors.estado ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                  } hover:shadow-md`}
                >
                  <option value="activo">Activo</option>
                  <option value="finalizado">Finalizado</option>
                </select>
                {errors.estado && <p className="mt-2 text-sm text-red-600 font-medium">{errors.estado.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">
                  Duración en Meses <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  {...register('meses_duracion')}
                  value={mesesDuracion}
                  onChange={(e) => setMesesDuracion(parseInt(e.target.value) || 1)}
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all duration-200 bg-white shadow-sm ${
                    errors.meses_duracion ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                  } hover:shadow-md`}
                  min="1"
                />
                {errors.meses_duracion && <p className="mt-2 text-sm text-red-600 font-medium">{errors.meses_duracion.message}</p>}
              </div>


            </div>

            <ArticuloInput articulos={articulos} setArticulos={setArticulos} />

            <div className="bg-gradient-to-r from-blue-50 to-gray-50 p-6 rounded-xl border border-blue-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Resumen del Empeño</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 font-medium">Avalúo Total:</span>
                  <span className="text-2xl font-bold text-blue-600">$ {valorTotal.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-500">Duración:</span>
                  <span className="text-gray-700 font-medium">{mesesDuracion} meses</span>
                </div>
                <p className="text-xs text-gray-500 mt-4 italic">
                  * Los préstamos se agregarán después de crear el empeño
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                variant="primary"
                disabled={loading}
                className="shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 px-8 py-3"
              >
                {isEdit ? 'Actualizar Empeño' : 'Crear Empeño'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EmpenoForm;