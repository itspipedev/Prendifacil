import Card from '../../../../components/ui/Card';

const ResumenGeneralCards = ({ resumenGeneral, gananciasTotales, empenosPorTipo, formatCurrency }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <Card className="hover:shadow-xl transition-all duration-300 hover:scale-105 bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
        <div className="text-3xl font-bold text-blue-700">
          {resumenGeneral?.total_prestamos_activos || 0}
        </div>
        <p className="text-sm text-blue-600">Total Préstamos Activos</p>
      </Card>
      <Card className="hover:shadow-xl transition-all duration-300 hover:scale-105 bg-gradient-to-br from-green-50 to-green-100 border-green-200">
        <div className="text-3xl font-bold text-green-700">
          {formatCurrency(resumenGeneral?.valor_total || 0)}
        </div>
        <p className="text-sm text-green-600">Valor Total</p>
      </Card>
      <Card className="hover:shadow-xl transition-all duration-300 hover:scale-105 bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
        <div className="text-3xl font-bold text-purple-700">
          {formatCurrency(gananciasTotales?.totalGanancias || 0)}
        </div>
        <p className="text-sm text-purple-600">Ganancias Totales</p>
      </Card>
      <Card className="hover:shadow-xl transition-all duration-300 hover:scale-105 bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
        <div className="text-3xl font-bold text-orange-700">
          {empenosPorTipo.reduce((acc, item) => acc + item.cantidad_empenos, 0)}
        </div>
        <p className="text-sm text-orange-600">Total Empeños</p>
      </Card>
    </div>
  );
};

export default ResumenGeneralCards;
