import { useState } from 'react';
import Button from '../../../../../components/ui/Button';
import PermissionGate from '../../../../../components/PermissionGate';
import RegistrarPagoModal from '../../modals/RegistrarPagoModal';

const PagosTab = ({ empeno, onSuccess }) => {
  const [showAddModal, setShowAddModal] = useState(false);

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

  // Group payments by loan
  const pagosPorPrestamo = {};
  empeno.pagos?.forEach(pago => {
    if (!pagosPorPrestamo[pago.id_prestamo_fk]) {
      pagosPorPrestamo[pago.id_prestamo_fk] = [];
    }
    pagosPorPrestamo[pago.id_prestamo_fk].push(pago);
  });

  const hasActiveLoans = empeno.prestamos?.some(p => ['pendiente', 'vencido', 'activo'].includes(p.estado));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-800">Historial de Pagos</h3>
        <Button
          variant="primary"
          onClick={() => setShowAddModal(true)}
          // disabled={!hasActiveLoans} Removed to allow forced payment
          title={!hasActiveLoans ? 'Advertencia: No hay préstamos activos' : ''}
        >
          Registrar Pago
        </Button>
      </div>

      {/* Payments by Loan */}
      {empeno.prestamos && empeno.prestamos.length > 0 ? (
        <div className="space-y-6">
          {empeno.prestamos.map((prestamo) => {
            const pagosPrestamo = pagosPorPrestamo[prestamo.id_prestamo_pk] || [];
            const totalPagado = pagosPrestamo.reduce((sum, p) => sum + parseFloat(p.monto), 0);
            const pendiente = parseFloat(prestamo.monto_prestamo) - totalPagado;

            return (
              <div key={prestamo.id_prestamo_pk} className="bg-white border border-gray-200 rounded-lg p-6">
                {/* Loan Header */}
                <div className="flex justify-between items-start mb-4 pb-4 border-b border-gray-200">
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900">
                      Préstamo #{prestamo.id_prestamo_pk}
                    </h4>
                    <p className="text-sm text-gray-500">
                      Monto: {formatCurrency(prestamo.monto_prestamo)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Pendiente</p>
                    <p className="text-xl font-bold text-orange-600">
                      {formatCurrency(pendiente)}
                    </p>
                  </div>
                </div>

                {/* Payments List */}
                {pagosPrestamo.length > 0 ? (
                  <div className="space-y-2">
                    {pagosPrestamo.map((pago) => (
                      <div
                        key={pago.id_pago_pk}
                        className="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-medium text-gray-900">
                              {formatDate(pago.fecha_pago)}
                            </span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              pago.tipo_pago === 'interes' ? 'bg-yellow-100 text-yellow-800' :
                              pago.tipo_pago === 'capital' ? 'bg-blue-100 text-blue-800' :
                              'bg-purple-100 text-purple-800'
                            }`}>
                              {pago.tipo_pago}
                            </span>
                            <span className="text-xs text-gray-500">
                              {pago.metodo_pago}
                            </span>
                          </div>
                          {pago.observaciones && (
                            <p className="text-xs text-gray-500 mt-1">{pago.observaciones}</p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-green-600">
                            {formatCurrency(pago.monto)}
                          </p>
                        </div>
                      </div>
                    ))}
                    
                    {/* Summary */}
                    <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg border border-blue-200 mt-4">
                      <span className="font-semibold text-gray-700">Total Pagado:</span>
                      <span className="text-xl font-bold text-blue-600">
                        {formatCurrency(totalPagado)}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6 text-gray-500">
                    No hay pagos registrados para este préstamo
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-gray-500">No hay préstamos para mostrar pagos</p>
        </div>
      )}

      {/* Register Payment Modal */}
      <RegistrarPagoModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        empeno={empeno}
        onSuccess={handleAddSuccess}
      />
    </div>
  );
};

export default PagosTab;
