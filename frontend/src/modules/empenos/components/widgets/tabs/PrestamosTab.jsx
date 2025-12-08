import { useState } from 'react';
import Button from '../../../../../components/ui/Button';
import PermissionGate from '../../../../../components/PermissionGate';
import AddPrestamoModal from '../../modals/AddPrestamoModal';
import RegistrarPagoModal from '../../modals/RegistrarPagoModal';
import HistorialPagosModal from '../../modals/HistorialPagosModal';

const PrestamosTab = ({ empeno, disponible, onSuccess }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showPagoModal, setShowPagoModal] = useState(false);
  const [showHistorialModal, setShowHistorialModal] = useState(false);
  const [selectedPrestamo, setSelectedPrestamo] = useState(null);

  const formatCurrency = (amount) => {
    return `$${parseFloat(amount).toLocaleString('es-CO')}`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-CO');
  };

  const handleAddSuccess = () => {
    setShowAddModal(false);
    onSuccess();
  };

  const handlePagoClick = (prestamo) => {
    setSelectedPrestamo(prestamo);
    setShowPagoModal(true);
  };

  const handleHistorialClick = (prestamo) => {
    setSelectedPrestamo(prestamo);
    setShowHistorialModal(true);
  };

  const handlePagoSuccess = () => {
    setShowPagoModal(false);
    setSelectedPrestamo(null);
    onSuccess();
  };

  return (
    <div className="space-y-6">
      {/* Header with Available Amount */}
      <div className={`p-4 rounded-lg border ${disponible < 0 ? 'bg-red-50 border-red-200' : 'bg-purple-50 border-purple-200'}`}>
          <div className="flex justify-between items-center">
          <div>
            <p className="text-sm text-gray-600">Disponible para Prestar</p>
            <p className={`text-2xl font-bold ${disponible < 0 ? 'text-red-600' : 'text-purple-600'}`}>
              {disponible < 0 ? '$0' : formatCurrency(disponible)}
            </p>
            {disponible < 0 && (
              <p className="text-xs text-red-500 mt-1 font-medium">
                Sobreprestado por {formatCurrency(Math.abs(disponible))}
              </p>
            )}
          </div>
            <Button
              variant="primary"
              onClick={() => setShowAddModal(true)}
              // disabled={disponible <= 0} Removed to allow override
              title={disponible <= 0 ? 'Advertencia: No hay monto disponible' : ''}
            >
              + Agregar Préstamo
            </Button>
        </div>
      </div>

      {/* Loans List */}
      {empeno.prestamos && empeno.prestamos.length > 0 ? (
        <div className="space-y-4">
          {empeno.prestamos.map((prestamo) => {
            const montoPagado = prestamo.pagos
              ?.reduce((sum, p) => sum + parseFloat(p.monto_pago), 0) || 0;
            
            const pendiente = parseFloat(prestamo.monto_prestamo) - montoPagado;
            const porcentajePagado = (montoPagado / parseFloat(prestamo.monto_prestamo)) * 100;

            // Check for valid states to pay (pendiente or vencido)
            const canPay = ['pendiente', 'vencido', 'activo'].includes(prestamo.estado);

            return (
              <div
                key={prestamo.id_prestamo_pk}
                className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900">
                      Préstamo #{prestamo.id_prestamo_pk}
                    </h4>
                    <p className="text-sm text-gray-500">{formatDate(prestamo.fecha_inicio)}</p>
                  </div>
                  <div className="flex gap-2">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      prestamo.estado === 'activo' || prestamo.estado === 'pendiente' ? 'bg-green-100 text-green-800' : 
                      prestamo.estado === 'pagado' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {prestamo.estado}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleHistorialClick(prestamo)}
                    >
                      Historial
                    </Button>
                    {canPay && (
                        <Button
                          variant="success"
                          size="sm"
                          onClick={() => handlePagoClick(prestamo)}
                        >
                          Pagar
                        </Button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-gray-500">Monto Prestado</p>
                    <p className="text-lg font-bold text-gray-900">
                      {formatCurrency(prestamo.monto_prestamo)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Pagado</p>
                    <p className="text-lg font-bold text-green-600">
                      {formatCurrency(montoPagado)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Pendiente</p>
                    <p className="text-lg font-bold text-orange-600">
                      {formatCurrency(pendiente)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Fecha Fin</p>
                    <p className="text-sm text-gray-700">{formatDate(prestamo.fecha_fin)}</p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(porcentajePagado, 100)}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-1 text-right">
                  {porcentajePagado.toFixed(1)}% pagado
                </p>

                {prestamo.observaciones && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500 mb-1">Observaciones:</p>
                    <p className="text-sm text-gray-700">{prestamo.observaciones}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-gray-500 mb-4">No hay préstamos registrados</p>
          {disponible > 0 && (
              <Button
                variant="primary"
                onClick={() => setShowAddModal(true)}
              >
                Agregar Primer Préstamo
              </Button>
          )}
        </div>
      )}

      {/* Add Prestamo Modal */}
      {/* Add Prestamo Modal */}
      <AddPrestamoModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        empeno={empeno}
        disponible={disponible}
        onSuccess={handleAddSuccess}
      />

      {/* Registrar Pago Modal */}
      {selectedPrestamo && (
        <RegistrarPagoModal
          open={showPagoModal}
          onClose={() => {
            setShowPagoModal(false);
            setSelectedPrestamo(null);
          }}
          empeno={empeno}
          prestamo={selectedPrestamo}
          onSuccess={handlePagoSuccess}
        />
      )}

      {/* Historial Pagos Modal */}
      {selectedPrestamo && (
        <HistorialPagosModal
          open={showHistorialModal}
          onClose={() => {
            setShowHistorialModal(false);
            setSelectedPrestamo(null);
          }}
          pagos={selectedPrestamo.pagos}
          prestamo={selectedPrestamo}
        />
      )}
    </div>
  );
};

export default PrestamosTab;
