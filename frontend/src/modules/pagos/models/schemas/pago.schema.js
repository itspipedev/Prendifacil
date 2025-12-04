import * as yup from 'yup';

export const pagoSchema = yup.object({
  id_prestamo_fk: yup.string().required('El préstamo es requerido'),
  monto_pago: yup.number().positive('El monto debe ser mayor a 0').required('El monto del pago es requerido'),
  tipo_pago: yup.string().oneOf(['capital', 'interes', 'total'], 'Tipo de pago inválido').required('El tipo de pago es requerido'),
  metodo_pago: yup.string().oneOf(['efectivo', 'transferencia', 'tarjeta'], 'Método de pago inválido').required('El método de pago es requerido'),
  notas: yup.string().nullable(),
});
