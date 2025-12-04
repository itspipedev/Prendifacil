import { useState } from 'react';
import { useForm } from 'react-hook-form';
import Button from '../../../../components/ui/Button.jsx';
import toast from 'react-hot-toast';

const RegistrarPagoModal = ({ open, onClose, empeno, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors }, watch, reset } = useForm({
    defaultValues: {
      id_prestamo_fk: '',
      monto: '',
      tipo_pago: 'interes',
      metodo_pago: 'efectivo',
      observaciones: ''
    }
  });

  const tipoPago = watch('tipo_pago');
  const prestamoSeleccionado = watch('id_prestamo_fk');

  // Encontrar el préstamo seleccionado
  const prestamo = empeno?.prestamos?.find(p => p.id_prestamo_pk === parseInt(prestamoSeleccionado));

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      // Llamar al servicio para registrar pago
      const response = await fetch(`http://localhost:3001/api/pagos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          ...data,
          id_empeno_fk: empeno.id_empeno_pk,
          monto: parseFloat(data.monto)
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.msg || 'Error al registrar pago');
      }

      const result = await response.json();
      toast.success('Pago registrado exitosamente');
      reset();
      onSuccess(result);
      onClose();
    } catch (error) {
      toast.error(error.message || 'Error al registrar pago');
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-800">Registrar Pago</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Préstamo <span className="text-red-500">*</span>
            </label>
            <select
              {...register('id_prestamo_fk', { required: 'Debe seleccionar un préstamo' })}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                errors.id_prestamo_fk ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
              }`}
            >
              <option value="">Seleccione un préstamo</option>
              {empeno?.prestamos?.map((p) => (
                <option key={p.id_prestamo_pk} value={p.id_prestamo_pk}>
                  Préstamo #{p.id_prestamo_pk} - ${p.monto_prestamo?.toLocaleString()} ({p.estado})
                </option>
              ))}
            </select>
            {errors.id_prestamo_fk && <p className="mt-1 text-sm text-red-600">{errors.id_prestamo_fk.message}</p>}
          </div>

          {prestamo && (
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Monto Préstamo:</span>
                  <span className="font-semibold">$ {prestamo.monto_prestamo?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Estado:</span>
                  <span className={`font-semibold ${prestamo.estado === 'activo' ? 'text-green-600' : 'text-gray-600'}`}>
                    {prestamo.estado}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Tipo de Pago <span className="text-red-500">*</span>
            </label>
            <select
              {...register('tipo_pago', { required: 'Debe seleccionar el tipo de pago' })}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                errors.tipo_pago ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
              }`}
            >
              <option value="interes">Pago a Intereses</option>
              <option value="capital">Pago a Capital</option>
              <option value="mixto">Pago Mixto (Interés + Capital)</option>
            </select>
            {errors.tipo_pago && <p className="mt-1 text-sm text-red-600">{errors.tipo_pago.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Monto <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              {...register('monto', { 
                required: 'El monto es requerido',
                min: { value: 0.01, message: 'El monto debe ser mayor a 0' }
              })}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                errors.monto ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
              }`}
              placeholder="0.00"
            />
            {errors.monto && <p className="mt-1 text-sm text-red-600">{errors.monto.message}</p>}
            {tipoPago === 'interes' && <p className="mt-1 text-xs text-gray-500">Se aplicará a los intereses acumulados</p>}
            {tipoPago === 'capital' && <p className="mt-1 text-xs text-gray-500">Se aplicará al monto principal del préstamo</p>}
            {tipoPago === 'mixto' && <p className="mt-1 text-xs text-gray-500">Se distribuirá entre intereses y capital</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Método de Pago <span className="text-red-500">*</span>
            </label>
            <select
              {...register('metodo_pago', { required: 'Debe seleccionar el método de pago' })}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                errors.metodo_pago ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
              }`}
            >
              <option value="efectivo">Efectivo</option>
              <option value="transferencia">Transferencia</option>
              <option value="tarjeta">Tarjeta</option>
              <option value="otro">Otro</option>
            </select>
            {errors.metodo_pago && <p className="mt-1 text-sm text-red-600">{errors.metodo_pago.message}</p>}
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
              disabled={loading}
            >
              {loading ? 'Registrando...' : 'Registrar Pago'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegistrarPagoModal;
