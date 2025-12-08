import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import Modal from '../../../../components/ui/Modal';
import Button from '../../../../components/ui/Button';
import UserSelector from './UserSelector';
import ArticuloInput from './ArticuloInput';
import { empenoService } from '../../services/empenoService';
import toast from 'react-hot-toast';

const empenoSchema = yup.object().shape({
  id_usuario_fk: yup.number().required('El usuario es requerido'),
  estado: yup.string().required('El estado es requerido'),
  meses_duracion: yup.number().min(1, 'Mínimo 1 mes').required('La duración es requerida'),
  articulos: yup.array().min(1, 'Debe agregar al menos un artículo'),
});

const EmpenoFormModal = ({ isOpen, onClose, onSuccess }) => {
  const [activeTab, setActiveTab] = useState('general');
  const [articulos, setArticulos] = useState([]);
  const [crearPrestamo, setCrearPrestamo] = useState(false);
  const [montoPrestamo, setMontoPrestamo] = useState('');
  const [tasaInteres, setTasaInteres] = useState(5);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset, setValue, watch, trigger } = useForm({
    resolver: yupResolver(empenoSchema),
    defaultValues: {
      id_usuario_fk: '',
      estado: 'activo',
      meses_duracion: 6,
      articulos: [],
    },
  });

  // Update form value when articulos state changes
  useEffect(() => {
    setValue('articulos', articulos);
  }, [articulos, setValue]);

  const avaluoTotal = articulos.reduce((sum, art) => sum + (parseFloat(art.valor_estimado) || 0), 0);
  const montoPrestamoNum = parseFloat(montoPrestamo) || 0;
  const disponible = avaluoTotal - montoPrestamoNum;

  const onSubmit = async (data) => {
    try {
      if (articulos.length === 0) {
        toast.error('Debe agregar al menos un artículo');
        setActiveTab('articulos');
        return;
      }

      // Validation removed to allow override as per user request
      // if (crearPrestamo && montoPrestamoNum > avaluoTotal) {
      //   toast.error('El monto del préstamo no puede exceder el avalúo total');
      //   setActiveTab('prestamo');
      //   return;
      // }

      setLoading(true);
      
      // Crear empeño
      const empenoData = {
        ...data,
        articulos,
        valor_total: avaluoTotal,
      };
      
      const response = await empenoService.createEmpeno(empenoData);
      const empenoId = response.data.empeno.id_empeno_pk;
      
      // Si se marcó crear préstamo, crearlo
      if (crearPrestamo && montoPrestamoNum > 0) {
        await empenoService.addPrestamoToEmpeno(empenoId, {
          monto_solicitado: montoPrestamoNum,
          tasa_interes_mensual: tasaInteres,
          meses_duracion: data.meses_duracion,
        });
      }
      
      toast.success('Empeño creado correctamente');
      handleClose();
      onSuccess();
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || error.response?.data?.error || 'Error al crear empeño');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setActiveTab('general');
    setArticulos([]);
    setCrearPrestamo(false);
    setMontoPrestamo('');
    setTasaInteres(5);
    reset();
    onClose();
  };

  const onError = (errors) => {
    console.log('Form errors:', errors);
    if (errors.articulos) {
      toast.error(errors.articulos.message || 'Debe agregar al menos un artículo');
      setActiveTab('articulos');
    } else if (errors.id_usuario_fk || errors.estado || errors.meses_duracion) {
      toast.error('Por favor complete la información general requerida');
      setActiveTab('general');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Nuevo Empeño"
      size="xl"
    >
      <form onSubmit={handleSubmit(onSubmit, onError)} className="flex flex-col h-full">
        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
            <p className="text-sm text-gray-600 mb-1">Avalúo Total</p>
            <p className="text-2xl font-bold text-blue-600">
              ${avaluoTotal.toLocaleString('es-CO')}
            </p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg border border-green-100">
            <p className="text-sm text-gray-600 mb-1">Préstamo Inicial</p>
            <p className="text-2xl font-bold text-green-600">
              ${montoPrestamoNum.toLocaleString('es-CO')}
            </p>
          </div>
          <div className={`p-4 rounded-lg border ${disponible < 0 ? 'bg-red-50 border-red-100' : 'bg-purple-50 border-purple-100'}`}>
            <p className="text-sm text-gray-600 mb-1">Disponible</p>
            <p className={`text-2xl font-bold ${disponible < 0 ? 'text-red-600' : 'text-purple-600'}`}>
              ${disponible.toLocaleString('es-CO')}
            </p>
            {disponible < 0 && (
              <p className="text-xs text-red-500 mt-1 font-medium">⚠️ Excede el avalúo</p>
            )}
          </div>
        </div>

        {/* Tabs Navigation */}
        <div className="border-b border-gray-200 mb-6">
          <div className="flex space-x-4 px-2">
            <button
              type="button"
              className={`pb-3 px-4 text-sm font-medium transition-all duration-200 border-b-2 ${
                activeTab === 'general'
                  ? 'text-blue-600 border-blue-600'
                  : 'text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300'
              }`}
              onClick={() => setActiveTab('general')}
            >
              1. Información General
            </button>
            <button
              type="button"
              className={`pb-3 px-4 text-sm font-medium transition-all duration-200 border-b-2 ${
                activeTab === 'articulos'
                  ? 'text-blue-600 border-blue-600'
                  : 'text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300'
              }`}
              onClick={() => setActiveTab('articulos')}
            >
              2. Artículos ({articulos.length})
            </button>
            <button
              type="button"
              className={`pb-3 px-4 text-sm font-medium transition-all duration-200 border-b-2 ${
                activeTab === 'prestamo'
                  ? 'text-blue-600 border-blue-600'
                  : 'text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300'
              }`}
              onClick={() => setActiveTab('prestamo')}
            >
              3. Préstamo Inicial
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar px-2 pb-4">
          {/* Tab 1: General */}
          <div className={activeTab === 'general' ? 'block' : 'hidden'}>
            <div className="space-y-6 max-w-2xl mx-auto">
              <UserSelector 
                register={register}
                errors={errors}
                setValue={setValue}
              />

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Estado del Empeño
                  </label>
                  <select
                    {...register('estado')}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="activo">Activo</option>
                    <option value="pendiente">Pendiente</option>
                  </select>
                  {errors.estado && <p className="text-red-500 text-xs mt-1">{errors.estado.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Duración (meses)
                  </label>
                  <input
                    type="number"
                    {...register('meses_duracion')}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="1"
                  />
                  {errors.meses_duracion && <p className="text-red-500 text-xs mt-1">{errors.meses_duracion.message}</p>}
                </div>
              </div>
            </div>
          </div>

          {/* Tab 2: Artículos */}
          <div className={activeTab === 'articulos' ? 'block' : 'hidden'}>
            <div className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 mb-4">
                <p className="text-sm text-blue-800">
                  Agregue los artículos que formarán parte de este empeño. El avalúo total determinará el monto máximo del préstamo.
                </p>
              </div>
              <ArticuloInput articulos={articulos} setArticulos={setArticulos} />
            </div>
          </div>

          {/* Tab 3: Préstamo */}
          <div className={activeTab === 'prestamo' ? 'block' : 'hidden'}>
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <input
                  type="checkbox"
                  id="crearPrestamo"
                  checked={crearPrestamo}
                  onChange={(e) => setCrearPrestamo(e.target.checked)}
                  className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                />
                <label htmlFor="crearPrestamo" className="font-medium text-gray-700 cursor-pointer select-none">
                  Crear préstamo inicial automáticamente
                </label>
              </div>

              {crearPrestamo && (
                <div className="space-y-6 animate-fade-in-down">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Monto a Prestar <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-3.5 text-gray-500">$</span>
                      <input
                        type="number"
                        value={montoPrestamo}
                        onChange={(e) => setMontoPrestamo(e.target.value)}
                        className={`w-full pl-8 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                          disponible < 0 ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                        }`}
                        placeholder="0.00"
                      />
                    </div>
                    <div className="flex justify-between mt-2 text-xs">
                      <span className="text-gray-500">Máximo sugerido: ${avaluoTotal.toLocaleString()}</span>
                      {disponible < 0 && <span className="text-red-600 font-bold">Excede el avalúo por ${Math.abs(disponible).toLocaleString()}</span>}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Tasa de Interés Mensual (%)
                    </label>
                    <div className="flex items-center gap-4">
                      <input
                        type="number"
                        value={tasaInteres}
                        onChange={(e) => setTasaInteres(parseFloat(e.target.value))}
                        step="0.1"
                        className="w-32 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <div className="text-sm text-gray-600 bg-gray-50 px-4 py-2 rounded-lg border border-gray-200">
                        <div className="flex justify-between mb-1">
                          <span>Interés mensual:</span>
                          <span className="font-bold text-gray-900">${((montoPrestamoNum * tasaInteres) / 100).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between mb-1">
                          <span>Total intereses ({watch('meses_duracion')} meses):</span>
                          <span className="font-bold text-gray-900">${((montoPrestamoNum * tasaInteres / 100) * watch('meses_duracion')).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-gray-200 mt-2">
                          <span className="font-bold text-blue-600">Total a Pagar:</span>
                          <span className="font-bold text-blue-600 text-lg">${(montoPrestamoNum + ((montoPrestamoNum * tasaInteres / 100) * watch('meses_duracion'))).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {!crearPrestamo && (
                <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                  <p>No se creará ningún préstamo inicial.</p>
                  <p className="text-sm mt-2">El empeño se creará solo con los artículos registrados.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end gap-3 pt-6 border-t border-gray-200 mt-4">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={loading}
            className="px-8"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="animate-spin">⏳</span> Creando...
              </span>
            ) : (
              'Crear Empeño'
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default EmpenoFormModal;
