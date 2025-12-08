import PropTypes from 'prop-types';
import SearchBar from '../../../../components/ui/SearchBar.jsx';
import Button from '../../../../components/ui/Button.jsx';

const EmpenosFilter = ({
  searchTerm,
  setSearchTerm,
  filters,
  onSearch,
  onFilterChange
}) => {
  return (
    <div className="bg-white shadow-lg rounded-xl p-6 border border-gray-100">
      <div className="flex flex-col lg:flex-row gap-4">
        <SearchBar
          placeholder="Buscar por usuario o ID"
          onSearch={onSearch}
          className="flex-1"
        />
        <div className="flex flex-col sm:flex-row gap-4 lg:w-64">
          <select
            value={filters.estado}
            onChange={(e) => onFilterChange(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white shadow-sm hover:shadow-md"
          >
            <option value="">Todos los estados</option>
            <option value="activo">Activo</option>
            <option value="completado">Completado</option>
            <option value="vencido">Vencido</option>
          </select>
        </div>
      </div>
    </div>
  );
};

EmpenosFilter.propTypes = {
  searchTerm: PropTypes.string,
  setSearchTerm: PropTypes.func,
  filters: PropTypes.object.isRequired,
  onSearch: PropTypes.func.isRequired,
  onFilterChange: PropTypes.func.isRequired,
};

export default EmpenosFilter;
