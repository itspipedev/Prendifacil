import { useState } from 'react';
import { useForm } from 'react-hook-form';
import Modal from '../../../../components/ui/Modal';
import Button from '../../../../components/ui/Button.jsx';
import toast from 'react-hot-toast';
import { empenoService } from '../../services/empenoService';

const AddPrestamoModal = ({ open, onClose, empeno, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors }, reset, watch } = useForm({
    defaultValues: {
      monto_solicitado: '',
      tasa_interes_mensual: 5,
      meses_duracion: 6,
      observaciones: ''
    }
  });

  const montoSolicitado = watch('monto_solicitado');
  const montoSolicitadoNum = parseFloat(montoSolicitado) || 0;

  // Calcular monto disponible
  const montoPrestado = empeno?.prestamos?.reduce((sum, p) => sum + p.monto_prestamo, 0) || 0;
  const cupoDisponible = (empeno?.valor_total || 0) - montoPrestado;
  const nuevoDisponible = cupoDisponible - montoSolicitadoNum;

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      
      // Prepare payload with correct types
      const payload = {
        ...data,
        monto_solicitado: parseFloat(data.monto_solicitado),
        tasa_interes_mensual: parseFloat(data.tasa_interes_mensual),
        meses_duracion: parseInt(data.meses_duracion)
      };

      // Llamar al servicio para agregar préstamo
      const response = await empenoService.addPrestamoToEmpeno(empeno.id_empeno_pk, payload);

      const result = response.data;
      toast.success('Préstamo agregado exitosamente');
      reset();
      onSuccess(result);
      onClose();
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.msg || error.message || 'Error al agregar préstamo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title="Agregar Préstamo"
      size="lg"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
            <p className="text-sm text-gray-600 mb-1">Cupo Disponible</p>
            <p className="text-2xl font-bold text-blue-600">
              ${cupoDisponible.toLocaleString('es-CO')}
            </p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg border border-green-100">
            <p className="text-sm text-gray-600 mb-1">Nuevo Préstamo</p>
            <p className="text-2xl font-bold text-green-600">
              ${montoSolicitadoNum.toLocaleString('es-CO')}
            </p>
          </div>
          <div className={`p-4 rounded-lg border ${nuevoDisponible < 0 ? 'bg-red-50 border-red-100' : 'bg-purple-50 border-purple-100'}`}>
            <p className="text-sm text-gray-600 mb-1">Nuevo Disponible</p>
            <p className={`text-2xl font-bold ${nuevoDisponible < 0 ? 'text-red-600' : 'text-purple-600'}`}>
              ${nuevoDisponible.toLocaleString('es-CO')}
            </p>
            {nuevoDisponible < 0 && (
              <p className="text-xs text-red-500 mt-1 font-medium">⚠️ Excede el cupo</p>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Monto Solicitado <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              {...register('monto_solicitado', { 
                required: 'El monto es requerido',
                min: { value: 1, message: 'El monto debe ser mayor a 0' },
                // max validation removed to allow override
              })}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                errors.monto_solicitado ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
              }`}
              placeholder="0.00"
            />
            {errors.monto_solicitado && <p className="mt-1 text-sm text-red-600">{errors.monto_solicitado.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Tasa de Interés Mensual (%) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              {...register('tasa_interes_mensual', { 
                required: 'La tasa de interés es requerida',
                min: { value: 0.01, message: 'Debe ser mayor a 0' },
                max: { value: 100, message: 'No puede exceder 100%' }
              })}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                errors.tasa_interes_mensual ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
              }`}
            />
            {errors.tasa_interes_mensual && <p className="mt-1 text-sm text-red-600">{errors.tasa_interes_mensual.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Duración (meses) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              {...register('meses_duracion', { 
                required: 'La duración es requerida',
                min: { value: 1, message: 'Mínimo 1 mes' }
              })}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                errors.meses_duracion ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
              }`}
            />
            {errors.meses_duracion && <p className="mt-1 text-sm text-red-600">{errors.meses_duracion.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Observaciones
            </label>
            <textarea
              {...register('observaciones')}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows="3"
              placeholder="Notas adicionales (opcional)"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={loading} // Removed montoDisponible check
            >
              {loading ? 'Agregando...' : 'Agregar Préstamo'}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

export default AddPrestamoModal;
