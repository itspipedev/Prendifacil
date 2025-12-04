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
    <div className="bg-gray-50 rounded-lg p-6 shadow-inner border border-gray-200 mb-6">
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Seleccionar Mes
          </label>
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => onMonthChange(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 shadow-sm"
          />
        </div>
        <div className="flex-1">
          <SearchBar
            placeholder="Buscar por cliente, identificación o mes..."
            value={searchTerm}
            onChange={onSearchChange}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Filtrar por Cliente
          </label>
          <input
            type="text"
            placeholder="Identificación del cliente"
            value={clientFilter}
            onChange={(e) => onClientFilterChange(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 shadow-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Estado
          </label>
          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 shadow-sm"
          >
            <option value="">Todos los estados</option>
            <option value="generado">Generado</option>
            <option value="pendiente">Pendiente</option>
            <option value="pagado">Pagado</option>
          </select>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={onFilter}
            variant="primary"
            size="md"
          >
            Filtrar
          </Button>
        </div>
        <div className="flex gap-2">
          <PermissionGate permission="ver_reportes">
            <Button
              onClick={onGenerateReport}
              variant="secondary"
              className="px-4 py-3"
            >
              Descargar Reporte PDF
            </Button>
            <Button
              onClick={onGenerateExcelReport}
              variant="secondary"
              className="px-4 py-3"
            >
              Descargar Reporte Excel
            </Button>
          </PermissionGate>
        </div>
      </div>
      <div className="flex gap-6 mt-4">
        <div className="text-center">
          <p className="text-2xl font-bold text-blue-600">${summary.total.toLocaleString()}</p>
          <p className="text-sm text-gray-600">Total Intereses</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-green-600">{summary.count}</p>
          <p className="text-sm text-gray-600">Cantidad</p>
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
