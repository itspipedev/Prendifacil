import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { empenoService } from '../services/empenoService';
import { userService } from '../services/userService';
import { useAuth } from '../contexts/AuthContext';
import FormField from '../components/ui/FormField';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorMessage from '../components/ui/ErrorMessage';
import toast from 'react-hot-toast';

const articuloSchema = yup.object({
  nombre_articulo: yup.string().min(2, 'El nombre debe tener al menos 2 caracteres').required('El nombre del artículo es requerido'),
  tipo_articulo: yup.string().min(2, 'El tipo debe tener al menos 2 caracteres').required('El tipo del artículo es requerido'),
});

const schema = yup.object({
  id_usuario_fk: yup.number().required('El usuario es requerido'),
  estado: yup.string().oneOf(['activo', 'completado', 'vencido']).required('El estado es requerido'),
  meses_duracion: yup.number().min(1, 'La duración debe ser al menos 1 mes').required('La duración en meses es requerida'),
  tasa_interes_mensual: yup.number().min(0, 'La tasa no puede ser negativa').max(100, 'La tasa no puede exceder 100%').required('La tasa de interés mensual es requerida'),
});

const EmpenoForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, roles } = useAuth();
  const isEdit = !!id;
  const isAdmin = roles.includes('Admin');
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState(null);
  const [usuarios, setUsuarios] = useState([]);
  const [articulos, setArticulos] = useState([{ nombre_articulo: '', tipo_articulo: '', valor_estimado: '' }]);
  const [valorTotal, setValorTotal] = useState(0);
  const [mesesDuracion, setMesesDuracion] = useState(6);
  const [tasaInteresMensual, setTasaInteresMensual] = useState(5); // Tasa por defecto 5%
  const [montoConInteres, setMontoConInteres] = useState(0);

  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      id_usuario_fk: '',
      estado: 'activo',
      articulos: articulos,
      meses_duracion: 6,
      tasa_interes_mensual: 5,
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Cargar usuarios
        const responseUsuarios = await userService.getUsers();
        let usuariosData = responseUsuarios.data.usuarios;

        // Si no es admin, solo mostrar su propio usuario
        if (!isAdmin) {
          usuariosData = usuariosData.filter(u => u.id_usuario_pk === user.id);
        }

        setUsuarios(usuariosData);

        // Para usuarios no admin, preseleccionar su usuario
        if (!isAdmin && usuariosData.length > 0) {
          reset({
            ...reset(),
            id_usuario_fk: user.id
          });
        }

        if (isEdit && id) {
           const responseEmpeno = await empenoService.getEmpenoById(id);
           const empeno = responseEmpeno.data;
           setArticulos(empeno.articulos || []);
           setValorTotal(empeno.valor_total || 0);

           let calculatedMeses = 6;
           let calculatedTasa = 5;
           if (empeno.prestamos && empeno.prestamos.length > 0) {
             const prestamo = empeno.prestamos[0]; // Usar el primer préstamo para calcular
             const fechaInicio = new Date(prestamo.fecha_inicio);
             const fechaFin = new Date(prestamo.fecha_fin);
             const diffTime = fechaFin.getTime() - fechaInicio.getTime();
             calculatedMeses = Math.round(diffTime / (1000 * 60 * 60 * 24 * 30.44)); // approximate months
             calculatedTasa = prestamo.interes_mensual;
           }
           setMesesDuracion(calculatedMeses);
           setTasaInteresMensual(calculatedTasa);

           reset({
             id_usuario_fk: empeno.id_usuario_fk,
             estado: empeno.estado,
             articulos: empeno.articulos || [],
             meses_duracion: calculatedMeses,
             tasa_interes_mensual: calculatedTasa,
           });
         }
      } catch (err) {
        setError(err.response?.data?.message || 'Error al cargar datos');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, isEdit, reset]);

  useEffect(() => {
    const total = articulos.reduce((sum, articulo) => sum + (parseFloat(articulo.valor_estimado) || 0), 0);
    setValorTotal(total);
    setValue('articulos', articulos); // Actualizar el valor en el formulario para validación
  }, [articulos, setValue]);

  useEffect(() => {
    const interes = (valorTotal * (tasaInteresMensual / 100) * mesesDuracion);
    setMontoConInteres(valorTotal + interes);
  }, [valorTotal, mesesDuracion, tasaInteresMensual]);

  const addArticulo = () => {
    setArticulos([...articulos, { nombre_articulo: '', tipo_articulo: '', valor_estimado: '' }]);
  };

  const removeArticulo = (index) => {
    if (articulos.length > 1) {
      setArticulos(articulos.filter((_, i) => i !== index));
    }
  };

  const updateArticulo = (index, field, value) => {
    const updatedArticulos = articulos.map((articulo, i) =>
      i === index ? { ...articulo, [field]: value } : articulo
    );
    setArticulos(updatedArticulos);
  };

  const onFormSubmit = async (data) => {
    // Validación manual de artículos
    if (articulos.length === 0) {
      toast.error('Debe agregar al menos un artículo');
      return;
    }

    for (let i = 0; i < articulos.length; i++) {
      const art = articulos[i];
      if (!art.nombre_articulo.trim() || !art.tipo_articulo) {
        toast.error(`El artículo ${i + 1} debe tener nombre y tipo`);
        return;
      }
    }

    try {
      setLoading(true);
      const formData = {
        ...data,
        articulos,
        valor_total: valorTotal,
        meses_duracion: mesesDuracion,
        tasa_interes_mensual: tasaInteresMensual,
        monto_con_interes: montoConInteres,
      };

      if (isEdit) {
        await empenoService.updateEmpeno(id, formData);
        toast.success('Empeño actualizado correctamente');
      } else {
        await empenoService.createEmpeno(formData);
        toast.success('Empeño creado correctamente');
      }
      navigate('/empenos');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al guardar empeño');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-50 p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-gray-600">
            {isEdit ? 'Editar Empeño' : 'Crear Empeño'}
          </h1>
          <p className="text-gray-600 mt-2">
            {isEdit ? 'Modifica los datos del empeño' : 'Ingresa los datos del nuevo empeño'}
          </p>
        </div>

        <div className="bg-white shadow-xl rounded-xl p-8 border border-gray-100">
          <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-8">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">
                  Usuario <span className="text-red-500">*</span>
                </label>
                <select
                  {...register('id_usuario_fk')}
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all duration-200 bg-white shadow-sm ${
                    errors.id_usuario_fk ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                  } hover:shadow-md`}
                >
                  <option value="">Selecciona un usuario</option>
                  {usuarios.map((usuario) => (
                    <option key={usuario.id_usuario_pk} value={usuario.id_usuario_pk}>
                      {usuario.nombre_usuario} - {usuario.identificacion}
                    </option>
                  ))}
                </select>
                {errors.id_usuario_fk && <p className="mt-2 text-sm text-red-600 font-medium">{errors.id_usuario_fk.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">
                  Estado <span className="text-red-500">*</span>
                </label>
                <select
                  {...register('estado')}
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all duration-200 bg-white shadow-sm ${
                    errors.estado ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                  } hover:shadow-md`}
                >
                  <option value="activo">Activo</option>
                  <option value="finalizado">Finalizado</option>
                </select>
                {errors.estado && <p className="mt-2 text-sm text-red-600 font-medium">{errors.estado.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">
                  Duración en Meses <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  {...register('meses_duracion')}
                  value={mesesDuracion}
                  onChange={(e) => setMesesDuracion(parseInt(e.target.value) || 1)}
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all duration-200 bg-white shadow-sm ${
                    errors.meses_duracion ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                  } hover:shadow-md`}
                  min="1"
                />
                {errors.meses_duracion && <p className="mt-2 text-sm text-red-600 font-medium">{errors.meses_duracion.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-2">
                  Tasa de Interés Mensual (%) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  {...register('tasa_interes_mensual')}
                  value={tasaInteresMensual}
                  onChange={(e) => setTasaInteresMensual(parseFloat(e.target.value) || 0)}
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all duration-200 bg-white shadow-sm ${
                    errors.tasa_interes_mensual ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                  } hover:shadow-md`}
                  min="0"
                  max="100"
                />
                {errors.tasa_interes_mensual && <p className="mt-2 text-sm text-red-600 font-medium">{errors.tasa_interes_mensual.message}</p>}
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-6">
                <label className="block text-lg font-semibold text-gray-800">
                  Artículos <span className="text-red-500">*</span>
                </label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addArticulo}
                  className="shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                >
                  Agregar Artículo
                </Button>
              </div>
              <div className="space-y-6">
                {articulos.map((articulo, index) => (
                  <div key={index} className="bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow duration-300">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold text-gray-800">Artículo {index + 1}</h3>
                      {articulos.length > 1 && (
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          onClick={() => removeArticulo(index)}
                          className="shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105"
                        >
                          Remover
                        </Button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                       <div>
                         <label className="block text-sm font-medium text-gray-700 mb-2">
                           Nombre del Artículo
                         </label>
                         <input
                           type="text"
                           value={articulo.nombre_articulo}
                           onChange={(e) => updateArticulo(index, 'nombre_articulo', e.target.value)}
                           className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm hover:shadow-md"
                           placeholder="Ej: Reloj de oro"
                         />
                       </div>
                       <div>
                         <label className="block text-sm font-medium text-gray-700 mb-2">
                           Tipo del Artículo
                         </label>
                         <select
                           value={articulo.tipo_articulo}
                           onChange={(e) => updateArticulo(index, 'tipo_articulo', e.target.value)}
                           className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm hover:shadow-md"
                         >
                           <option value="">Seleccionar tipo</option>
                           <option value="oro">Oro</option>
                           <option value="plata">Plata</option>
                           <option value="electrónicos">Electrónicos</option>
                           <option value="joyas">Joyas</option>
                           <option value="vehículos">Vehículos</option>
                           <option value="otros">Otros</option>
                         </select>
                       </div>
                     </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-xl p-6 shadow-lg">
              <div className="flex justify-between items-center mb-4">
                <span className="text-lg font-semibold text-gray-800">Valor Total Estimado:</span>
                <span className="text-2xl font-bold text-green-700">{formatCurrency(valorTotal)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-gray-800">Monto con Interés ({mesesDuracion} meses al {tasaInteresMensual}% mensual):</span>
                <span className="text-2xl font-bold text-blue-700">{formatCurrency(montoConInteres)}</span>
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                variant="primary"
                disabled={loading}
                className="shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 px-8 py-3"
              >
                {isEdit ? 'Actualizar Empeño' : 'Crear Empeño'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EmpenoForm;