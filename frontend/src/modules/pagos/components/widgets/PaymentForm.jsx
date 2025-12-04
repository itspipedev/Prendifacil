import FormField from '../../../../components/ui/FormField';

const PaymentForm = ({ register, errors }) => {
  return (
    <div className="space-y-6">
      <FormField
        label="Monto a Pagar"
        type="number"
        name="monto_pago"
        register={register}
        errors={errors}
        required
      />

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Tipo de Pago</label>
        <select 
            {...register('tipo_pago')}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        >
            <option value="interes">Solo Interés</option>
            <option value="capital">Abono a Capital</option>
            <option value="total">Pago Total</option>
        </select>
        {errors.tipo_pago && <p className="text-red-500 text-sm mt-1">{errors.tipo_pago.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Método de Pago</label>
        <select 
            {...register('metodo_pago')}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        >
            <option value="efectivo">Efectivo</option>
            <option value="transferencia">Transferencia</option>
            <option value="tarjeta">Tarjeta</option>
        </select>
        {errors.metodo_pago && <p className="text-red-500 text-sm mt-1">{errors.metodo_pago.message}</p>}
      </div>

      <FormField
        label="Notas"
        name="notas"
        register={register}
        errors={errors}
        type="textarea"
      />
    </div>
  );
};

export default PaymentForm;
