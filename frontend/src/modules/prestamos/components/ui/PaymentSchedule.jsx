import PropTypes from 'prop-types';

const PaymentSchedule = ({ prestamo }) => {
  const calculateDaysRemaining = () => {
    if (!prestamo.fecha_fin) return null;
    const today = new Date();
    const endDate = new Date(prestamo.fecha_fin);
    const diffTime = endDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysRemaining = calculateDaysRemaining();

  return (
    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
      <h4 className="font-semibold text-blue-900 mb-2">Calendario de Pago</h4>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-600">Fecha inicio:</span>
          <span className="font-medium">{new Date(prestamo.fecha_inicio).toLocaleDateString()}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Fecha fin:</span>
          <span className="font-medium">{prestamo.fecha_fin ? new Date(prestamo.fecha_fin).toLocaleDateString() : 'N/A'}</span>
        </div>
        {daysRemaining !== null && (
          <div className="flex justify-between pt-2 border-t border-blue-200">
            <span className="text-gray-600">Días restantes:</span>
            <span className={`font-bold ${daysRemaining < 0 ? 'text-red-600' : 'text-green-600'}`}>
              {daysRemaining < 0 ? `Vencido hace ${Math.abs(daysRemaining)} días` : `${daysRemaining} días`}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

PaymentSchedule.propTypes = {
  prestamo: PropTypes.object.isRequired,
};

export default PaymentSchedule;
