import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { empenoService } from '../services/empenoService';
import { useAuth } from '../contexts/AuthContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorMessage from '../components/ui/ErrorMessage';
import Modal from '../components/ui/Modal';
import FormField from '../components/ui/FormField';
import toast from 'react-hot-toast';

const EmpenoDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { roles: userRoles } = useAuth();
  const [empeno, setEmpeno] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddPrestamoModal, setShowAddPrestamoModal] = useState(false);
  const [prestamoForm, setPrestamoForm] = useState({
    monto_prestamo: '',
    meses: ''
  });
  const [showAddArticuloModal, setShowAddArticuloModal] = useState(false);
  const [articuloForm, setArticuloForm] = useState({
    nombre_articulo: '',
    tipo_articulo: ''
  });

  useEffect(() => {
    const fetchEmpeno = async () => {
      try {
        const response = await empenoService.getEmpenoById(id);
        setEmpeno(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Error al cargar el empeño');
      } finally {
        setLoading(false);
      }
    };

    fetchEmpeno();
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!empeno) return <ErrorMessage message="Empeño no encontrado" />;

  const isAdmin = userRoles.includes('Admin');

  const handleAddPrestamo = async () => {
    try {
      await empenoService.addPrestamoToEmpeno(id, prestamoForm);
      toast.success('Préstamo agregado exitosamente');
      setShowAddPrestamoModal(false);
      setPrestamoForm({ monto_prestamo: '', meses: '' });
      // Refresh the empeño data
      const response = await empenoService.getEmpenoById(id);
      setEmpeno(response.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al agregar préstamo');
    }
  };

  const handleAddArticulo = async () => {
    try {
      await empenoService.addArticuloToEmpeno(id, articuloForm);
      toast.success('Artículo agregado exitosamente');
      setShowAddArticuloModal(false);
      setArticuloForm({ nombre_articulo: '', tipo_articulo: '' });
      // Refresh the empeño data
      const response = await empenoService.getEmpenoById(id);
      setEmpeno(response.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al agregar artículo');
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-CO');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-gray-600">
              Detalles del Empeño
            </h1>
            <p className="text-gray-600 mt-2">ID: {empeno.id_empeno_pk} • {formatDate(empeno.fecha_empeno)}</p>
          </div>
          <div className="flex gap-3">
            {isAdmin && (
              <Button
                variant="secondary"
                onClick={() => navigate(`/empenos/${id}/editar`)}
                className="shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
              >
                Editar
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => navigate('/empenos')}
              className="shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
            >
              Volver
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="bg-gradient-to-br from-white to-gray-50 shadow-xl border border-gray-200 hover:shadow-2xl transition-shadow duration-300">
            <h2 className="text-2xl font-semibold mb-6 text-gray-800 border-b border-gray-200 pb-2">Información del Empeño</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                <span className="font-medium text-gray-700">ID Empeño:</span>
                <span className="text-gray-900">{empeno.id_empeno_pk}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="font-medium text-gray-700">Fecha del Empeño:</span>
                <span className="text-gray-900">{formatDate(empeno.fecha_empeno)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <span className="font-medium text-gray-700">Valor Total:</span>
                <span className="text-green-700 font-semibold">{formatCurrency(empeno.valor_total)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
                <span className="font-medium text-gray-700">Estado:</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  empeno.estado === 'activo' ? 'bg-green-100 text-green-800' :
                  empeno.estado === 'completado' ? 'bg-blue-100 text-blue-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {empeno.estado}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                <span className="font-medium text-gray-700">Número de Artículos:</span>
                <span className="text-gray-900">{empeno.articulos?.length || 0}</span>
              </div>
              {empeno.meses_duracion && (
                <div className="flex justify-between items-center p-3 bg-indigo-50 rounded-lg">
                  <span className="font-medium text-gray-700">Duración (Meses):</span>
                  <span className="text-gray-900">{empeno.meses_duracion}</span>
                </div>
              )}
              {empeno.tasa_interes_mensual && (
                <div className="flex justify-between items-center p-3 bg-pink-50 rounded-lg">
                  <span className="font-medium text-gray-700">Tasa Interés Mensual:</span>
                  <span className="text-gray-900">{empeno.tasa_interes_mensual}%</span>
                </div>
              )}
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-white to-gray-50 shadow-xl border border-gray-200 hover:shadow-2xl transition-shadow duration-300">
            <h2 className="text-2xl font-semibold mb-6 text-gray-800 border-b border-gray-200 pb-2">Información del Usuario</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                <span className="font-medium text-gray-700">Nombre:</span>
                <span className="text-gray-900">{empeno.usuario?.nombre_usuario}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="font-medium text-gray-700">Identificación:</span>
                <span className="text-gray-900">{empeno.usuario?.identificacion}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <span className="font-medium text-gray-700">Correo:</span>
                <span className="text-gray-900">{empeno.usuario?.correo_usuario}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
                <span className="font-medium text-gray-700">Teléfono:</span>
                <span className="text-gray-900">{empeno.usuario?.telefono_usuario || 'No especificado'}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                <span className="font-medium text-gray-700">Dirección:</span>
                <span className="text-gray-900">{empeno.usuario?.direccion_usuario || 'No especificada'}</span>
              </div>
            </div>
          </Card>
        </div>

        <Card className="bg-gradient-to-br from-white to-gray-50 shadow-xl border border-gray-200 hover:shadow-2xl transition-shadow duration-300">
          <div className="flex justify-between items-center mb-6 border-b border-gray-200 pb-2">
            <h2 className="text-2xl font-semibold text-gray-800">Artículos del Empeño</h2>
            {isAdmin && (
              <Button
                variant="primary"
                onClick={() => setShowAddArticuloModal(true)}
                className="shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
              >
                Agregar Artículo
              </Button>
            )}
          </div>
          {empeno.articulos && empeno.articulos.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {empeno.articulos.map((articulo) => (
                <div key={articulo.id_articulo_pk} className="bg-white border border-gray-200 rounded-lg p-4 shadow-md hover:shadow-lg transition-shadow duration-300">
                  <h3 className="font-semibold text-lg text-gray-800 mb-2">{articulo.nombre_articulo}</h3>
                  <div className="space-y-1 text-sm">
                    <p className="text-gray-600"><span className="font-medium">Tipo:</span> {articulo.tipo_articulo}</p>
                    <p className="text-gray-600"><span className="font-medium">Estado:</span> <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      articulo.estado === 'empeñado' ? 'bg-yellow-100 text-yellow-800' :
                      articulo.estado === 'retirado' ? 'bg-green-100 text-green-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {articulo.estado}
                    </span></p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No hay artículos asociados</p>
          )}
        </Card>

        {empeno.prestamos && empeno.prestamos.length > 0 && (
          <Card className="bg-gradient-to-br from-white to-gray-50 shadow-xl border border-gray-200 hover:shadow-2xl transition-shadow duration-300">
            <div className="flex justify-between items-center mb-6 border-b border-gray-200 pb-2">
              <h2 className="text-2xl font-semibold text-gray-800">Préstamos Asociados ({empeno.prestamos.length})</h2>
              {isAdmin && (
                <Button
                  variant="primary"
                  onClick={() => setShowAddPrestamoModal(true)}
                  className="shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                >
                  Agregar Préstamo
                </Button>
              )}
            </div>
            <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-gray-800">Total Prestado:</span>
                <span className="text-2xl font-bold text-blue-700">
                  {formatCurrency(empeno.prestamos.reduce((total, prestamo) => total + prestamo.monto_prestamo, 0))}
                </span>
              </div>
            </div>
            <div className="space-y-6">
              {empeno.prestamos.map((prestamo, index) => (
                <div key={prestamo.id_prestamo_pk} className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm">
                  <h3 className="text-lg font-semibold mb-4 text-gray-800">Préstamo #{index + 1}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-4">
                      <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                        <span className="font-medium text-gray-700">ID Préstamo:</span>
                        <span className="text-gray-900">{prestamo.id_prestamo_pk}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                        <span className="font-medium text-gray-700">Monto del Préstamo:</span>
                        <span className="text-green-700 font-semibold">{formatCurrency(prestamo.monto_prestamo)}</span>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                        <span className="font-medium text-gray-700">Fecha de Inicio:</span>
                        <span className="text-gray-900">{formatDate(prestamo.fecha_inicio)}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-indigo-50 rounded-lg">
                        <span className="font-medium text-gray-700">Fecha de Fin:</span>
                        <span className="text-gray-900">{prestamo.fecha_fin ? formatDate(prestamo.fecha_fin) : 'No definida'}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-pink-50 rounded-lg">
                        <span className="font-medium text-gray-700">Estado del Préstamo:</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          prestamo.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-800' :
                          prestamo.estado === 'pagado' ? 'bg-green-100 text-green-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {prestamo.estado}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/prestamos/${prestamo.id_prestamo_pk}`)}
                      className="shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                    >
                      Ver Detalles del Préstamo
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {empeno.intereses && empeno.intereses.length > 0 && (
          <Card className="bg-gradient-to-br from-white to-gray-50 shadow-xl border border-gray-200 hover:shadow-2xl transition-shadow duration-300">
            <h2 className="text-2xl font-semibold mb-6 text-gray-800 border-b border-gray-200 pb-2">Intereses Asociados ({empeno.intereses.length})</h2>
            <div className="mb-6 p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-gray-800">Total Intereses:</span>
                <span className="text-2xl font-bold text-green-700">
                  {formatCurrency(empeno.intereses.reduce((total, interes) => total + interes.valor_interes, 0))}
                </span>
              </div>
            </div>
            <div className="space-y-4">
              {empeno.intereses.map((interes) => (
                <div key={interes.id_interes_pk} className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-gray-800">Mes: {interes.mes_interes}</p>
                      <p className="text-sm text-gray-600">Estado: {interes.estado}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-green-600">{formatCurrency(interes.valor_interes)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        <Modal
          isOpen={showAddPrestamoModal}
          onClose={() => setShowAddPrestamoModal(false)}
          title="Agregar Nuevo Préstamo"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Monto del Préstamo <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={prestamoForm.monto_prestamo}
                onChange={(e) => setPrestamoForm({ ...prestamoForm, monto_prestamo: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm hover:shadow-md"
                placeholder="Ingrese el monto"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Duración (Meses) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={prestamoForm.meses}
                onChange={(e) => setPrestamoForm({ ...prestamoForm, meses: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm hover:shadow-md"
                placeholder="Ingrese la duración en meses"
                required
              />
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowAddPrestamoModal(false)}
              >
                Cancelar
              </Button>
              <Button
                variant="primary"
                onClick={handleAddPrestamo}
              >
                Agregar Préstamo
              </Button>
            </div>
          </div>
        </Modal>

        <Modal
          isOpen={showAddArticuloModal}
          onClose={() => setShowAddArticuloModal(false)}
          title="Agregar Nuevo Artículo"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombre del Artículo <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={articuloForm.nombre_articulo}
                onChange={(e) => setArticuloForm({ ...articuloForm, nombre_articulo: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm hover:shadow-md"
                placeholder="Ingrese el nombre del artículo"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo de Artículo <span className="text-red-500">*</span>
              </label>
              <select
                value={articuloForm.tipo_articulo}
                onChange={(e) => setArticuloForm({ ...articuloForm, tipo_articulo: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm hover:shadow-md"
                required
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
            <div className="flex justify-end gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowAddArticuloModal(false)}
              >
                Cancelar
              </Button>
              <Button
                variant="primary"
                onClick={handleAddArticulo}
              >
                Agregar Artículo
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
};

export default EmpenoDetail;