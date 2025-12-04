import PropTypes from 'prop-types';

const MonthSelector = ({ selectedMonth, onMonthChange }) => {
  const months = [
    { value: 1, label: 'Enero' },
    { value: 2, label: 'Febrero' },
    { value: 3, label: 'Marzo' },
    { value: 4, label: 'Abril' },
    { value: 5, label: 'Mayo' },
    { value: 6, label: 'Junio' },
    { value: 7, label: 'Julio' },
    { value: 8, label: 'Agosto' },
    { value: 9, label: 'Septiembre' },
    { value: 10, label: 'Octubre' },
    { value: 11, label: 'Noviembre' },
    { value: 12, label: 'Diciembre' },
  ];

  return (
    <select
      value={selectedMonth}
      onChange={(e) => onMonthChange(parseInt(e.target.value))}
      className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm"
    >
      {months.map(month => (
        <option key={month.value} value={month.value}>
          {month.label}
        </option>
      ))}
    </select>
  );
};

MonthSelector.propTypes = {
  selectedMonth: PropTypes.number.isRequired,
  onMonthChange: PropTypes.func.isRequired,
};

export default MonthSelector;
