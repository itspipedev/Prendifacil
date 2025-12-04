const EmpenoSummary = ({ valorTotal, montoConInteres, mesesDuracion, tasaInteresMensual }) => {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(amount);
  };

  return (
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
  );
};

export default EmpenoSummary;
