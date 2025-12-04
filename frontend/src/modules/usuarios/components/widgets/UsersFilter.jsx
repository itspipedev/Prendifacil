import PropTypes from 'prop-types';
import Button from '../../../../components/ui/Button.jsx';
import SearchBar from '../../../../components/ui/SearchBar.jsx';

const UsersFilter = ({
  searchTerm,
  filters,
  onSearch,
  onFilterChange,
  setSearchTerm
}) => {
  return (
    <div className="bg-gray-50 rounded-lg p-6 shadow-inner border border-gray-200">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <SearchBar
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onSearch={onSearch}
            placeholder="Buscar por nombre o identificación"
            className="w-full transition-all duration-300 focus-within:shadow-md"
          />
        </div>
        <div className="sm:w-48">
          <select
            value={filters.estado}
            onChange={(e) => onFilterChange(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 hover:border-gray-400 shadow-sm"
          >
            <option value="">Todos los estados</option>
            <option value="activo">Activo</option>
            <option value="inactivo">Inactivo</option>
            <option value="suspendido">Suspendido</option>
          </select>
        </div>
      </div>
    </div>
  );
};

UsersFilter.propTypes = {
  searchTerm: PropTypes.string,
  filters: PropTypes.object.isRequired,
  onSearch: PropTypes.func.isRequired,
  onFilterChange: PropTypes.func.isRequired,
};

export default UsersFilter;
