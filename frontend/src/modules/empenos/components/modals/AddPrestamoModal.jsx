import { useState } from 'react';
import { useForm } from 'react-hook-form';
import Button from '../../../../components/ui/Button.jsx';
import toast from 'react-hot-toast';

const AddPrestamoModal = ({ open, onClose, empeno, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    defaultValues: {
      monto_solicitado: '',
      tasa_interes_mensual: 5,
      meses_duracion: 6,
      observaciones: ''
    }
  });

  // Calcular monto disponible
  const montoPrestado = empeno?.prestamos?.reduce((sum, p) => sum + p.monto_prestamo, 0) || 0;
  const montoDisponible = (empeno?.valor_total || 0) - montoPrestado;

  const onSubmit = async (data) => {
    if (parseFloat(data.monto_solicitado) > montoDisponible) {
      toast.error(`El monto solicitado excede el disponible ($${montoDisponible.toLocaleString()})`);
      return;
    }

    try {
      setLoading(true);
      // Llamar al servicio para agregar préstamo
      const response = await fetch(`http://localhost:3001/api/empenos/${empeno.id_empeno_pk}/prestamos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.msg || 'Error al agregar préstamo');
      }

      const result = await response.json();
      toast.success('Préstamo agregado exitosamente');
      reset();
      onSuccess(result);
      onClose();
    } catch (error) {
      toast.error(error.message || 'Error al agregar préstamo');
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-800">Agregar Préstamo</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Avalúo Total:</span>
              <span className="font-semibold text-gray-800">$ {empeno?.valor_total?.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Ya Prestado:</span>
              <span className="font-semibold text-gray-800">$ {montoPrestado.toLocaleString()}</span>
            </div>
            <div className="flex justify-between border-t border-blue-300 pt-2">
              <span className="text-gray-700 font-medium">Disponible:</span>
              <span className="font-bold text-blue-600 text-lg">$ {montoDisponible.toLocaleString()}</span>
            </div>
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
                max: { value: montoDisponible, message: `No puede exceder $${montoDisponible.toLocaleString()}` }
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
              disabled={loading || montoDisponible <= 0}
            >
              {loading ? 'Agregando...' : 'Agregar Préstamo'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddPrestamoModal;
