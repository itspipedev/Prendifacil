import PropTypes from 'prop-types';
import SearchBar from '../../../../components/ui/SearchBar.jsx';

const ArticulosFilter = ({
  searchTerm,
  filters,
  onSearch,
  onFilterChange
}) => {
  return (
    <div className="flex flex-col lg:flex-row gap-4 mb-6">
      <div className="flex-1">
        <SearchBar
          placeholder="Buscar por nombre o tipo de artículo"
          onSearch={onSearch}
          className="w-full"
        />
      </div>
      <div className="flex flex-wrap gap-4">
        <select
          value={filters.tipo}
          onChange={(e) => onFilterChange('tipo', e.target.value)}
          className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm hover:shadow-md transition-all duration-200"
        >
          <option value="">Todos los tipos</option>
          <option value="oro">Oro</option>
          <option value="plata">Plata</option>
          <option value="electrónicos">Electrónicos</option>
          <option value="joyas">Joyas</option>
          <option value="vehículos">Vehículos</option>
        </select>
        <select
          value={filters.estado}
          onChange={(e) => onFilterChange('estado', e.target.value)}
          className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm hover:shadow-md transition-all duration-200"
        >
          <option value="">Todos los estados</option>
          <option value="empeñado">Empeñado</option>
          <option value="retirado">Retirado</option>
          <option value="disponible">Disponible</option>
        </select>
        <input
          type="number"
          placeholder="ID Empeño"
          value={filters.id_empeno}
          onChange={(e) => onFilterChange('id_empeno', e.target.value)}
          className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm hover:shadow-md transition-all duration-200"
        />
      </div>
    </div>
  );
};

ArticulosFilter.propTypes = {
  searchTerm: PropTypes.string,
  filters: PropTypes.object.isRequired,
  onSearch: PropTypes.func.isRequired,
  onFilterChange: PropTypes.func.isRequired,
};

export default ArticulosFilter;
