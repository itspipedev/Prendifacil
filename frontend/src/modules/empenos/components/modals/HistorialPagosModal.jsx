import Modal from '../../../../components/ui/Modal';

const HistorialPagosModal = ({ open, onClose, pagos, prestamo }) => {
  const pagosDelPrestamo = pagos?.filter(p => p.id_prestamo_fk === prestamo?.id_prestamo_pk) || [];
  
  const totalPagado = pagosDelPrestamo.reduce((sum, p) => sum + parseFloat(p.monto_pago), 0);
  const montoPrestamo = parseFloat(prestamo?.monto_prestamo || 0);
  const pendiente = Math.max(0, montoPrestamo - totalPagado); // Simplified pending calc, ideally should consider interest

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={`Historial de Pagos - Préstamo #${prestamo?.id_prestamo_pk}`}
      size="lg"
    >
      <div className="space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <p className="text-xs text-gray-500 uppercase font-semibold">Monto Préstamo</p>
            <p className="text-xl font-bold text-gray-900">${montoPrestamo.toLocaleString()}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <p className="text-xs text-green-600 uppercase font-semibold">Total Pagado</p>
            <p className="text-xl font-bold text-green-700">${totalPagado.toLocaleString()}</p>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
            <p className="text-xs text-orange-600 uppercase font-semibold">Saldo Pendiente (Capital)</p>
            <p className="text-xl font-bold text-orange-700">${pendiente.toLocaleString()}</p>
          </div>
        </div>

        {pagosDelPrestamo.length > 0 ? (
          <div className="overflow-hidden rounded-lg border border-gray-200 shadow-sm">
            <div className="max-h-96 overflow-y-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50 sticky top-0 z-10">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tipo</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Método</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notas</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Monto</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                {pagosDelPrestamo.map((pago) => (
                  <tr key={pago.id_pago_pk} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(pago.fecha_pago).toLocaleDateString()}
                      <div className="text-xs text-gray-400">{new Date(pago.fecha_pago).toLocaleTimeString()}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        pago.tipo_pago === 'interes' ? 'bg-orange-100 text-orange-800' : 
                        pago.tipo_pago === 'capital' ? 'bg-blue-100 text-blue-800' : 
                        'bg-green-100 text-green-800'
                      }`}>
                        {pago.tipo_pago === 'interes' ? 'Interés' : 
                         pago.tipo_pago === 'capital' ? 'Capital' : 'Total'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                      {pago.metodo_pago}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                      {pago.notas || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 text-right">
                      ${parseFloat(pago.monto_pago).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-gray-50 sticky bottom-0 z-10">
                <tr>
                  <td colSpan="4" className="px-6 py-4 text-sm font-bold text-gray-900 text-right">Total:</td>
                  <td className="px-6 py-4 text-sm font-bold text-green-600 text-right">
                    ${totalPagado.toLocaleString()}
                  </td>
                </tr>
              </tfoot>
            </table>
            </div>
          </div>
        ) : (
          <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-300">
            <p className="text-gray-500">No hay pagos registrados para este préstamo.</p>
          </div>
        )}

        <div className="flex justify-end pt-4 border-t border-gray-100">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-300"
          >
            Cerrar
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default HistorialPagosModal;
