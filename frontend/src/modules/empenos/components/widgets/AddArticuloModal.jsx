import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import Modal from '../../../../components/ui/Modal';
import Button from '../../../../components/ui/Button';
import { articuloService } from '../../../articulos/services/articuloService';
import { empenoService } from '../../services/empenoService';
import toast from 'react-hot-toast';

const articuloSchema = yup.object().shape({
  nombre_articulo: yup.string().required('El nombre es requerido'),
  tipo_articulo: yup.string().required('El tipo es requerido'),
  valor_estimado: yup.number()
    .required('El valor es requerido')
    .min(0, 'El valor debe ser mayor a 0')
    .typeError('Debe ser un número válido'),
});

const AddArticuloModal = ({ isOpen, onClose, onSuccess, empenoId, articulo }) => {
  const isEdit = !!articulo;

  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: yupResolver(articuloSchema),
    defaultValues: articulo || {
      nombre_articulo: '',
      tipo_articulo: '',
      valor_estimado: '',
    },
  });

  const onSubmit = async (data) => {
    try {
      if (isEdit) {
        await articuloService.updateArticulo(articulo.id_articulo_pk, data);
        toast.success('Artículo actualizado correctamente');
      } else {
        await empenoService.addArticulo(empenoId, data);
        toast.success('Artículo agregado correctamente');
      }
      reset();
      onSuccess();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al guardar artículo');
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isEdit ? 'Editar Artículo' : 'Agregar Artículo'}
      size="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-2">
            Nombre del Artículo <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            {...register('nombre_articulo')}
            className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all duration-200 ${
              errors.nombre_articulo ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
            }`}
            placeholder="Ej: Reloj de oro"
          />
          {errors.nombre_articulo && (
            <p className="mt-2 text-sm text-red-600">{errors.nombre_articulo.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-2">
            Tipo <span className="text-red-500">*</span>
          </label>
          <select
            {...register('tipo_articulo')}
            className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all duration-200 ${
              errors.tipo_articulo ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
            }`}
          >
            <option value="">Seleccionar tipo</option>
            <option value="oro">Oro</option>
            <option value="plata">Plata</option>
            <option value="electronico">Electrónico</option>
            <option value="joya">Joya</option>
            <option value="vehiculo">Vehículo</option>
            <option value="herramienta">Herramienta</option>
            <option value="mueble">Mueble</option>
            <option value="instrumento">Instrumento Musical</option>
            <option value="otro">Otro</option>
          </select>
          {errors.tipo_articulo && (
            <p className="mt-2 text-sm text-red-600">{errors.tipo_articulo.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-2">
            Valor Estimado <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            {...register('valor_estimado')}
            className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all duration-200 ${
              errors.valor_estimado ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
            }`}
            placeholder="Ej: 150000"
          />
          {errors.valor_estimado && (
            <p className="mt-2 text-sm text-red-600">{errors.valor_estimado.message}</p>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="primary"
          >
            {isEdit ? 'Actualizar' : 'Agregar'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default AddArticuloModal;
