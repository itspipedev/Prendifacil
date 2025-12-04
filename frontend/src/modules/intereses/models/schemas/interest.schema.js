import * as yup from 'yup';

export const interestSchema = yup.object({
  id_empeno_fk: yup.number().required('El empeño es requerido'),
  mes_interes: yup.string().required('El mes de interés es requerido'),
  valor_interes: yup.number().positive('El valor del interés debe ser mayor a 0').required('El valor del interés es requerido'),
  estado: yup.string().oneOf(['generado', 'pendiente', 'pagado'], 'Estado no válido').required('El estado es requerido'),
});
