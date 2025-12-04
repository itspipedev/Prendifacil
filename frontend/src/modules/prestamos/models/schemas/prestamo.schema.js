import * as yup from 'yup';

export const prestamoSchema = yup.object({
  id_empeno_fk: yup.string().required('El empeño es requerido'),
  monto_prestamo: yup.number().positive('El monto debe ser mayor a 0').required('El monto es requerido'),
  tasa_interes: yup.number().min(0, 'La tasa no puede ser negativa').required('La tasa de interés es requerida'),
  plazo_meses: yup.number().integer().positive('El plazo debe ser mayor a 0').required('El plazo es requerido'),
  fecha_inicio: yup.date().required('La fecha de inicio es requerida'),
});
