import React, { useState } from 'react';
import PropTypes from 'prop-types';
import LoadingSpinner from './LoadingSpinner';

const Table = ({
  data,
  columns,
  onSort,
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  loading = false,
  className = '',
  ...props
}) => {
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc');

  const handleSort = (column) => {
    const direction = sortColumn === column && sortDirection === 'asc' ? 'desc' : 'asc';
    setSortColumn(column);
    setSortDirection(direction);
    onSort && onSort(column, direction);
  };

  const handlePageChange = (page) => {
    onPageChange && onPageChange(page);
  };

  return (
    <div className={`w-full ${className}`} {...props}>
      <div className="overflow-x-auto shadow-lg rounded-lg relative min-h-[300px]">
        {loading && (
          <div className="absolute inset-0 bg-white bg-opacity-75 z-10 rounded-lg">
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
              <LoadingSpinner size="lg" />
            </div>
          </div>
        )}
        <table className="min-w-full bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-lg overflow-hidden">
          <thead className="bg-gradient-to-r from-blue-50 to-gray-100">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-6 py-4 border-b text-left cursor-pointer hover:bg-gradient-to-r hover:from-blue-100 hover:to-gray-200 transition-colors duration-200 font-semibold text-gray-800"
                  onClick={() => col.sortable && handleSort(col.key)}
                >
                  {col.label}
                  {col.sortable && (
                    <span className="ml-2 text-blue-600">
                      {sortColumn === col.key ? (sortDirection === 'asc' ? '↑' : '↓') : '↕'}
                    </span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, index) => (
              <tr key={index} className="hover:bg-gradient-to-r hover:from-blue-50 hover:to-gray-100 transition-colors duration-200">
                {columns.map((col) => (
                  <td key={col.key} className="px-6 py-4 border-b text-gray-700">
                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="flex justify-center items-center mt-6 space-x-3">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1 || loading}
            className="px-4 py-2 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg shadow-sm hover:from-gray-300 hover:to-gray-400 hover:shadow-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Anterior
          </button>
          <span className="px-4 py-2 bg-gradient-to-r from-blue-50 to-gray-100 rounded-lg shadow-sm font-medium text-gray-800">
            Página {currentPage} de {totalPages}
          </span>
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages || loading}
            className="px-4 py-2 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg shadow-sm hover:from-gray-300 hover:to-gray-400 hover:shadow-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  );
};

Table.propTypes = {
  data: PropTypes.arrayOf(PropTypes.object).isRequired,
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      sortable: PropTypes.bool,
      render: PropTypes.func,
    })
  ).isRequired,
  onSort: PropTypes.func,
  currentPage: PropTypes.number,
  totalPages: PropTypes.number,
  onPageChange: PropTypes.func,
  loading: PropTypes.bool,
  className: PropTypes.string,
};

export default Table;