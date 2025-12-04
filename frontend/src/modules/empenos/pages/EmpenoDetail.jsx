import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { empenoService } from '../services/empenoService';
import { useAuth } from '../../../contexts/AuthContext';
import { formatCurrency, formatDate } from '../models/mappers/empeno.mapper';
import Button from '../../../components/ui/Button.jsx';
import LoadingSpinner from '../../../components/ui/LoadingSpinner.jsx';
import ErrorMessage from '../../../components/ui/ErrorMessage.jsx';
import AddPrestamoModal from '../components/modals/AddPrestamoModal';
import RegistrarPagoModal from '../components/modals/RegistrarPagoModal';
import PermissionGate from '../../../components/PermissionGate';
import toast from 'react-hot-toast';

const EmpenoDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [empeno, setEmpeno] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('general');
  const [showAddPrestamoModal, setShowAddPrestamoModal] = useState(false);
  const [showRegistrarPagoModal, setShowRegistrarPagoModal] = useState(false);

  const fetchEmpeno = async () => {
    try {
      setLoading(true);
      const response = await empenoService.getEmpenoById(id);
      setEmpeno(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar el empeño');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmpeno();
  }, [id]);

  const handlePrestamoSuccess = () => {
    fetchEmpeno();
  };

  const handlePagoSuccess = () => {
    fetchEmpeno();
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!empeno) return <ErrorMessage message="Empeño no encontrado" />;

  // Calcular totales
  const montoPrestado = empeno.prestamos?.reduce((sum, p) => sum + p.monto_prestamo, 0) || 0;
  const montoDisponible = empeno.valor_total - montoPrestado;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-4xl font-extrabold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                Empeño #{empeno.id_empeno_pk}
              </h1>
              <p className="text-gray-600 mt-2 text-lg">
                Cliente: {empeno.usuario?.nombre_usuario} • {formatDate(empeno.fecha_empeno)}
              </p>
            </div>
            <div className="flex gap-3">
              <PermissionGate permission="editar_empenos">
                <Button
                  variant="secondary"
                  onClick={() => navigate(`/empenos/${id}/editar`)}
                >
                  Editar
                </Button>
              </PermissionGate>
              <Button
                variant="outline"
                onClick={() => navigate('/empenos')}
              >
                Volver
              </Button>
            </div>
          </div>

          {/* Resumen Rápido */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <p className="text-sm text-gray-600 mb-1">Avalúo Total</p>
              <p className="text-2xl font-bold text-blue-600">{formatCurrency(empeno.valor_total)}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <p className="text-sm text-gray-600 mb-1">Prestado</p>
              <p className="text-2xl font-bold text-green-600">{formatCurrency(montoPrestado)}</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
              <p className="text-sm text-gray-600 mb-1">Disponible</p>
              <p className="text-2xl font-bold text-purple-600">{formatCurrency(montoDisponible)}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <p className="text-sm text-gray-600 mb-1">Estado</p>
              <p className={`text-2xl font-bold ${empeno.estado === 'activo' ? 'text-green-600' : 'text-gray-600'}`}>
                {empeno.estado}
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200">
          <div className="flex space-x-4 px-8 pt-6 border-b border-gray-200">
            <button
              className={`pb-3 px-4 font-medium text-lg transition-colors duration-200 ${
                activeTab === 'general'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('general')}
            >
              Información General
            </button>
            <button
              className={`pb-3 px-4 font-medium text-lg transition-colors duration-200 ${
                activeTab === 'prestamos'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('prestamos')}
            >
              Préstamos ({empeno.prestamos?.length || 0})
            </button>
            <button
              className={`pb-3 px-4 font-medium text-lg transition-colors duration-200 ${
                activeTab === 'pagos'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('pagos')}
            >
              Pagos
            </button>
          </div>

          <div className="p-8">
            {/* Tab: Información General */}
            {activeTab === 'general' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Artículos Empeñados</h3>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tipo</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Avalúo</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {empeno.articulos?.map((articulo) => (
                          <tr key={articulo.id_articulo_pk}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {articulo.nombre_articulo}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {articulo.tipo_articulo}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-semibold text-gray-900">
                              {formatCurrency(articulo.valor_estimado)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="bg-gray-50">
                        <tr>
                          <td colSpan="2" className="px-6 py-4 text-sm font-bold text-gray-900">Total Avalúo:</td>
                          <td className="px-6 py-4 text-sm font-bold text-right text-blue-600">
                            {formatCurrency(empeno.valor_total)}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Préstamos */}
            {activeTab === 'prestamos' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-bold text-gray-800">Préstamos Asociados</h3>
                  <PermissionGate permission="crear_prestamos">
                    <Button
                      variant="primary"
                      onClick={() => setShowAddPrestamoModal(true)}
                      disabled={montoDisponible <= 0}
                    >
                      ➕ Agregar Préstamo
                    </Button>
                  </PermissionGate>
                </div>

                {empeno.prestamos && empeno.prestamos.length > 0 ? (
                  <div className="space-y-4">
                    {empeno.prestamos.map((prestamo) => (
                      <div key={prestamo.id_prestamo_pk} className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h4 className="text-lg font-semibold text-gray-800">Préstamo #{prestamo.id_prestamo_pk}</h4>
                            <p className="text-sm text-gray-500">{formatDate(prestamo.fecha_inicio)}</p>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                            prestamo.estado === 'activo' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {prestamo.estado}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div>
                            <p className="text-xs text-gray-500">Monto</p>
                            <p className="text-lg font-bold text-gray-900">{formatCurrency(prestamo.monto_prestamo)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Fecha Fin</p>
                            <p className="text-sm text-gray-700">{formatDate(prestamo.fecha_fin)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Intereses Generados</p>
                            <p className="text-sm text-gray-700">{empeno.intereses?.filter(i => i.id_prestamo_fk === prestamo.id_prestamo_pk).length || 0}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Observaciones</p>
                            <p className="text-sm text-gray-700">{prestamo.observaciones || 'N/A'}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
                    <p className="text-gray-500 mb-4">No hay préstamos asociados a este empeño</p>
                    <PermissionGate permission="crear_prestamos">
                      <Button
                        variant="primary"
                        onClick={() => setShowAddPrestamoModal(true)}
                      >
                        Agregar Primer Préstamo
                      </Button>
                    </PermissionGate>
                  </div>
                )}
              </div>
            )}

            {/* Tab: Pagos */}
            {activeTab === 'pagos' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-bold text-gray-800">Historial de Pagos</h3>
                  <PermissionGate permission="registrar_pagos">
                    <Button
                      variant="primary"
                      onClick={() => setShowRegistrarPagoModal(true)}
                      disabled={!empeno.prestamos || empeno.prestamos.length === 0}
                    >
                      💰 Registrar Pago
                    </Button>
                  </PermissionGate>
                </div>

                {empeno.pagos && empeno.pagos.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Préstamo</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tipo</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Monto</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Método</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {empeno.pagos.map((pago) => (
                          <tr key={pago.id_pago_pk}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {formatDate(pago.fecha_pago)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              #{pago.id_prestamo_fk}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                pago.tipo_pago === 'interes' ? 'bg-yellow-100 text-yellow-800' :
                                pago.tipo_pago === 'capital' ? 'bg-blue-100 text-blue-800' :
                                'bg-purple-100 text-purple-800'
                              }`}>
                                {pago.tipo_pago}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-semibold text-green-600">
                              {formatCurrency(pago.monto)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {pago.metodo_pago}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
                    <p className="text-gray-500 mb-4">No hay pagos registrados</p>
                    {empeno.prestamos && empeno.prestamos.length > 0 && (
                      <PermissionGate permission="registrar_pagos">
                        <Button
                          variant="primary"
                          onClick={() => setShowRegistrarPagoModal(true)}
                        >
                          Registrar Primer Pago
                        </Button>
                      </PermissionGate>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modales */}
      <AddPrestamoModal
        open={showAddPrestamoModal}
        onClose={() => setShowAddPrestamoModal(false)}
        empeno={empeno}
        onSuccess={handlePrestamoSuccess}
      />

      <RegistrarPagoModal
        open={showRegistrarPagoModal}
        onClose={() => setShowRegistrarPagoModal(false)}
        empeno={empeno}
        onSuccess={handlePagoSuccess}
      />
    </div>
  );
};

export default EmpenoDetail;