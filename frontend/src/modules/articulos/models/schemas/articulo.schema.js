import * as yup from 'yup';

export const articuloSchema = yup.object({
  nombre_articulo: yup.string().min(2, 'El nombre debe tener al menos 2 caracteres').required('El nombre del artículo es requerido'),
  tipo_articulo: yup.string().min(2, 'El tipo debe tener al menos 2 caracteres').oneOf(['oro', 'plata', 'electrónicos', 'joyas', 'vehículos'], 'Tipo de artículo no válido').required('El tipo de artículo es requerido'),
  valor_estimado: yup.number().positive('El valor estimado debe ser mayor a 0').required('El valor estimado es requerido'),
  estado: yup.string().oneOf(['empeñado', 'retirado', 'disponible']).required('El estado es requerido'),
  id_empeno_fk: yup.number().nullable(),
});
