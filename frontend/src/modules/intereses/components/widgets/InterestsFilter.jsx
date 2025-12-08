import PropTypes from 'prop-types';
import SearchBar from '../../../../components/ui/SearchBar.jsx';
import Button from '../../../../components/ui/Button.jsx';
import PermissionGate from '../../../../components/PermissionGate.jsx';
import InterestsChart from './InterestsChart.jsx';

const InterestsFilter = ({
  selectedMonth,
  searchTerm,
  clientFilter,
  statusFilter,
  summary,
  chartData,
  onMonthChange,
  onSearchChange,
  onClientFilterChange,
  onStatusFilterChange,
  onFilter,
  onGenerateReport,
  onGenerateExcelReport
}) => {
  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center hover:shadow-md transition-shadow">
          <div className="p-3 bg-blue-50 rounded-full mb-3">
            <span className="text-2xl font-bold text-blue-600">$</span>
          </div>
          <p className="text-3xl font-bold text-blue-600">${summary.total.toLocaleString()}</p>
          <p className="text-sm text-gray-500 font-medium uppercase tracking-wide mt-1">Total Intereses Generados</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center hover:shadow-md transition-shadow">
          <div className="p-3 bg-green-50 rounded-full mb-3">
            <span className="text-2xl font-bold text-green-600">#</span>
          </div>
          <p className="text-3xl font-bold text-green-600">{summary.count}</p>
          <p className="text-sm text-gray-500 font-medium uppercase tracking-wide mt-1">Cantidad de Registros</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center hover:shadow-md transition-shadow">
          <div className="p-3 bg-purple-50 rounded-full mb-3">
            <span className="text-2xl font-bold text-purple-600">%</span>
          </div>
          {/* Placeholder for future metric, e.g., Average Interest */}
          <p className="text-3xl font-bold text-purple-600">${(summary.total / (summary.count || 1)).toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
          <p className="text-sm text-gray-500 font-medium uppercase tracking-wide mt-1">Promedio por Interés</p>
        </div>
      </div>

      {/* Filters Section */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex flex-col lg:flex-row gap-4 items-end">
          <div className="w-full lg:w-auto">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">
              Mes
            </label>
            <div className="flex gap-2">
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => onMonthChange(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
              {selectedMonth && (
                <button
                  onClick={() => onMonthChange('')}
                  className="px-3 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors text-xs font-medium whitespace-nowrap"
                  title="Ver todos los meses"
                >
                  Ver Todos
                </button>
              )}
            </div>
          </div>
          
          <div className="flex-1 w-full">
             <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">
              Búsqueda
            </label>
            <SearchBar
              placeholder="Buscar por cliente, ID..."
              value={searchTerm}
              onChange={onSearchChange}
              className="w-full"
            />
          </div>

          <div className="w-full lg:w-48">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">
              Estado
            </label>
            <select
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all appearance-none"
            >
              <option value="">Todos</option>
              <option value="generado">Generado</option>
              <option value="pendiente">Pendiente</option>
              <option value="pagado">Pagado</option>
            </select>
          </div>

          <div className="flex gap-2 w-full lg:w-auto">
            <Button
              onClick={onFilter}
              variant="primary"
              className="h-[42px] px-6"
            >
              Filtrar
            </Button>
          </div>
        </div>
        
        {/* Actions Row */}
        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100 w-full">
          <PermissionGate permission="ver_reportes">
            <Button
              onClick={onGenerateReport}
              variant="outline"
              size="md"
              className="px-6 py-2.5 text-gray-700 border-gray-300 hover:bg-gray-50 hover:border-gray-400 font-medium transition-all shadow-sm"
            >
              Descargar PDF
            </Button>
            <Button
              onClick={onGenerateExcelReport}
              variant="outline"
              size="md"
              className="px-6 py-2.5 text-green-700 border-green-200 hover:bg-green-50 hover:border-green-300 font-medium transition-all shadow-sm"
            >
              Descargar Excel
            </Button>
          </PermissionGate>
        </div>
      </div>

      <InterestsChart data={chartData} />
    </div>
  );
};

InterestsFilter.propTypes = {
  searchTerm: PropTypes.string,
  filters: PropTypes.object.isRequired,
  summaryStats: PropTypes.object,
  onSearch: PropTypes.func.isRequired,
  onFilterChange: PropTypes.func.isRequired,
  onGenerateReport: PropTypes.func.isRequired,
};

export default InterestsFilter;
