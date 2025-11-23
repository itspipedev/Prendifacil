import React from 'react';
import PropTypes from 'prop-types';
import Input from './Input';

const SearchBar = ({
  value,
  onChange,
  onSearch,
  placeholder = 'Buscar...',
  filters = [],
  onFilterChange,
  className = '',
  ...props
}) => {
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && onSearch) {
      onSearch(value);
    }
  };

  return (
    <div className={`flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3 ${className}`} {...props}>
      <Input
        type="text"
        value={value}
        onChange={onChange}
        onKeyPress={handleKeyPress}
        placeholder={placeholder}
        className="flex-1"
      />
      {filters.length > 0 && (
        <select
          onChange={onFilterChange}
          className="px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gradient-to-r from-white to-gray-50 focus:shadow-md transition-all duration-300"
        >
          <option value="">Todos los filtros</option>
          {filters.map((filter) => (
            <option key={filter.value} value={filter.value}>
              {filter.label}
            </option>
          ))}
        </select>
      )}
    </div>
  );
};

SearchBar.propTypes = {
  value: PropTypes.string,
  onChange: PropTypes.func,
  onSearch: PropTypes.func,
  placeholder: PropTypes.string,
  filters: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })
  ),
  onFilterChange: PropTypes.func,
  className: PropTypes.string,
};

export default SearchBar;