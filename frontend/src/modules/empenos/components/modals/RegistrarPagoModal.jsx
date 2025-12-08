import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import Button from '../../../../components/ui/Button.jsx';
import Modal from '../../../../components/ui/Modal';
import toast from 'react-hot-toast';
import { pagoService } from '../../../pagos/services/pagoService';

const RegistrarPagoModal = ({ open, onClose, empeno, prestamo, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors }, watch, reset, setValue, trigger } = useForm({
    defaultValues: {
      id_prestamo_fk: prestamo?.id_prestamo_pk || '',
      monto: '',
      tipo_pago: 'interes',
      metodo_pago: 'efectivo',
      observaciones: ''
    }
  });

  const tipoPago = watch('tipo_pago');
  const prestamoSeleccionado = watch('id_prestamo_fk');
  const montoIngresado = parseFloat(watch('monto') || 0);

  // Encontrar el préstamo seleccionado
  const prestamoActual = empeno?.prestamos?.find(p => p.id_prestamo_pk === parseInt(prestamoSeleccionado));
  
  // Calcular saldos
  const interesesPendientes = empeno?.intereses
    ?.filter(i => i.estado === 'generado' || i.estado === 'pendiente')
    .reduce((sum, i) => sum + parseFloat(i.valor_interes), 0) || 0;

  const pagosCapital = prestamoActual?.pagos
    ?.filter(p => p.tipo_pago !== 'interes')
    .reduce((sum, p) => sum + parseFloat(p.monto_pago), 0) || 0;
  
  const capitalPendiente = prestamoActual ? parseFloat(prestamoActual.monto_prestamo) - pagosCapital : 0;
  const totalDeuda = interesesPendientes + capitalPendiente;

  // Pre-select prestamo
  useEffect(() => {
    if (prestamo && empeno) {
      setValue('id_prestamo_fk', prestamo.id_prestamo_pk);
    }
  }, [prestamo, empeno, setValue]);

  // Smart auto-fill based on type and pending balances
  useEffect(() => {
    if (!prestamoActual) return;

    if (interesesPendientes > 0) {
      setValue('tipo_pago', 'interes');
      // setValue('monto', interesesPendientes); // Removed auto-fill
    } else {
      setValue('tipo_pago', 'capital');
      // setValue('monto', capitalPendiente); // Removed auto-fill
    }
  }, [prestamoActual, interesesPendientes, capitalPendiente, setValue]);

  // Update amount when type changes
  useEffect(() => {
    setValue('monto', ''); // Reset to empty when type changes
  }, [tipoPago, setValue]);

  const handleTypeSelect = (type) => {
    setValue('tipo_pago', type);
    setValue('monto', ''); // Reset to empty on manual select
    trigger('monto');
  };

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      
      const pagoData = {
        ...data,
        id_empeno_fk: empeno.id_empeno_pk,
        id_prestamo_fk: parseInt(data.id_prestamo_fk),
        monto_pago: parseFloat(data.monto)
      };

      await pagoService.registrarPago(pagoData);

      toast.success('Pago registrado exitosamente');
      reset();
      onSuccess();
      onClose();
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.msg || error.message || 'Error al registrar pago');
    } finally {
      setLoading(false);
    }
  };

  // Calculate projected balance
  let nuevoSaldoInteres = interesesPendientes;
  let nuevoSaldoCapital = capitalPendiente;

  if (tipoPago === 'interes') {
    nuevoSaldoInteres = Math.max(0, interesesPendientes - montoIngresado);
  } else if (tipoPago === 'capital') {
    nuevoSaldoCapital = Math.max(0, capitalPendiente - montoIngresado);
  } else if (tipoPago === 'total' || tipoPago === 'mixto') {
    const remainingAfterInterest = Math.max(0, montoIngresado - interesesPendientes);
    nuevoSaldoInteres = Math.max(0, interesesPendientes - montoIngresado);
    nuevoSaldoCapital = Math.max(0, capitalPendiente - remainingAfterInterest);
  }

  // Determine max amount based on type
  const getMaxAmount = () => {
    if (tipoPago === 'interes') return interesesPendientes;
    if (tipoPago === 'capital') return capitalPendiente;
    return totalDeuda;
  };

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title="Registrar Pago"
      size="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        
        {/* Payment Type Selection Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div 
            onClick={() => handleTypeSelect('interes')}
            className={`cursor-pointer p-4 rounded-xl border-2 transition-all ${
              tipoPago === 'interes' 
                ? 'border-orange-500 bg-orange-50 ring-2 ring-orange-200' 
                : 'border-gray-200 hover:border-orange-300 hover:bg-gray-50'
            }`}
          >
            <div className="flex justify-between items-start mb-2">
              <span className={`font-semibold ${tipoPago === 'interes' ? 'text-orange-700' : 'text-gray-600'}`}>Solo Intereses</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">${interesesPendientes.toLocaleString()}</p>
            <p className="text-xs text-gray-500 mt-1">Pagar deuda de intereses</p>
          </div>

          <div 
            onClick={() => handleTypeSelect('capital')}
            className={`cursor-pointer p-4 rounded-xl border-2 transition-all ${
              tipoPago === 'capital' 
                ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200' 
                : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
            }`}
          >
            <div className="flex justify-between items-start mb-2">
              <span className={`font-semibold ${tipoPago === 'capital' ? 'text-blue-700' : 'text-gray-600'}`}>Abono a Capital</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">${capitalPendiente.toLocaleString()}</p>
            <p className="text-xs text-gray-500 mt-1">Reducir deuda principal</p>
          </div>

          <div 
            onClick={() => handleTypeSelect('total')}
            className={`cursor-pointer p-4 rounded-xl border-2 transition-all ${
              tipoPago === 'total' 
                ? 'border-green-500 bg-green-50 ring-2 ring-green-200' 
                : 'border-gray-200 hover:border-green-300 hover:bg-gray-50'
            }`}
          >
            <div className="flex justify-between items-start mb-2">
              <span className={`font-semibold ${tipoPago === 'total' ? 'text-green-700' : 'text-gray-600'}`}>Liquidación Total</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">${totalDeuda.toLocaleString()}</p>
            <p className="text-xs text-gray-500 mt-1">Pagar todo y finalizar</p>
          </div>
        </div>

        {/* Hidden input to store type, managed by cards */}
        <input type="hidden" {...register('tipo_pago')} />

        <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Monto a Pagar <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-4 top-3.5 text-gray-500 text-lg">$</span>
              <input
                type="number"
                step="0.01"
                {...register('monto', { 
                  required: 'El monto es requerido',
                  min: { value: 0.01, message: 'El monto debe ser mayor a 0' },
                  validate: (value) => {
                    const max = getMaxAmount();
                    if (parseFloat(value) > max + 0.01) {
                      return `El monto no puede exceder la deuda de $${max.toLocaleString()}`;
                    }
                    return true;
                  }
                })}
                readOnly={tipoPago === 'total'}
                className={`w-full pl-8 pr-4 py-3 text-lg font-bold border rounded-lg focus:outline-none focus:ring-2 ${
                  tipoPago === 'total' ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : 'bg-white text-gray-900'
                } ${
                  errors.monto ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                }`}
                placeholder="0.00"
              />
            </div>
            {errors.monto && <p className="mt-1 text-sm text-red-600">{errors.monto.message}</p>}
            {tipoPago === 'total' && (
              <p className="mt-1 text-xs text-blue-600">
                * El monto es fijo para la liquidación total. Para abonos parciales, seleccione Capital o Interés.
              </p>
            )}
            
            {/* Dynamic Balance Preview */}
            <div className="mt-4 flex justify-between items-center text-sm bg-white p-3 rounded-lg border border-gray-200">
              <span className="text-gray-600">Nuevo Saldo Estimado:</span>
              <div className="flex gap-4">
                <div className="flex flex-col items-end">
                  <span className="text-xs text-gray-500">Interés</span>
                  <span className={`font-bold ${nuevoSaldoInteres > 0 ? 'text-orange-600' : 'text-green-600'}`}>
                    ${nuevoSaldoInteres.toLocaleString()}
                  </span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-xs text-gray-500">Capital</span>
                  <span className={`font-bold ${nuevoSaldoCapital > 0 ? 'text-blue-600' : 'text-green-600'}`}>
                    ${nuevoSaldoCapital.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Método de Pago <span className="text-red-500">*</span>
              </label>
              <select
                {...register('metodo_pago', { required: 'Debe seleccionar el método de pago' })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="efectivo">Efectivo</option>
                <option value="transferencia">Transferencia</option>
                <option value="tarjeta">Tarjeta</option>
                <option value="otro">Otro</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Préstamo <span className="text-red-500">*</span>
              </label>
              <select
                {...register('id_prestamo_fk', { required: 'Debe seleccionar un préstamo' })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {empeno?.prestamos?.map((p) => {
                  const pagado = p.pagos?.reduce((sum, pago) => sum + parseFloat(pago.monto_pago), 0) || 0;
                  const pendiente = parseFloat(p.monto_prestamo) - pagado;
                  return (
                    <option key={p.id_prestamo_pk} value={p.id_prestamo_pk}>
                      Préstamo #{p.id_prestamo_pk} - Pendiente: ${pendiente.toLocaleString()}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Observaciones
            </label>
            <textarea
              {...register('observaciones')}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows="2"
              placeholder="Notas adicionales..."
            />
          </div>
        </div>

        <div className="flex justify-end space-x-3 pt-2">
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
            {loading ? 'Registrando...' : 'Confirmar Pago'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default RegistrarPagoModal;
