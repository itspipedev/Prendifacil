import PropTypes from 'prop-types';
import SearchBar from '../../../../components/ui/SearchBar.jsx';
import Button from '../../../../components/ui/Button.jsx';

const PrestamosFilter = ({
  searchTerm,
  filters,
  onSearch,
  onFilterChange
}) => {
  return (
    <div className="bg-gray-50 rounded-lg p-6 shadow-sm border border-gray-200">
      <div className="flex flex-col md:flex-row gap-4">
        <SearchBar
          placeholder="Buscar por usuario o monto"
          onSearch={onSearch}
          className="flex-1"
        />
        <select
          value={filters.estado}
          onChange={(e) => onFilterChange(e.target.value)}
          className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm hover:shadow-md"
        >
          <option value="">Todos los estados</option>
          <option value="pendiente">Pendiente</option>
          <option value="pagado">Pagado</option>
          <option value="vencido">Vencido</option>
        </select>
      </div>
    </div>
  );
};

PrestamosFilter.propTypes = {
  searchTerm: PropTypes.string,
  filters: PropTypes.object.isRequired,
  onSearch: PropTypes.func.isRequired,
  onFilterChange: PropTypes.func.isRequired,
};

export default PrestamosFilter;
