import * as yup from 'yup';

export const empenoSchema = yup.object({
  id_usuario_fk: yup.string().required('El usuario es requerido'),
  articulos: yup.array().of(
    yup.object({
      nombre_articulo: yup.string().required('El nombre del artículo es requerido'),
      tipo_articulo: yup.string().required('El tipo de artículo es requerido'),
      valor_estimado: yup.number().positive('El valor debe ser mayor a 0').required('El valor estimado es requerido'),
    })
  ).min(1, 'Debe agregar al menos un artículo'),
  monto_prestamo: yup.number().positive('El monto debe ser mayor a 0').required('El monto del préstamo es requerido'),
  tasa_interes: yup.number().min(0, 'La tasa no puede ser negativa').required('La tasa de interés es requerida'),
  plazo_meses: yup.number().integer().positive('El plazo debe ser mayor a 0').required('El plazo es requerido'),
});
