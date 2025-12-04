import PropTypes from 'prop-types';

const AmountDisplay = ({ amount, label = 'Monto', className = '' }) => {
  const formattedAmount = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP'
  }).format(amount);

  return (
    <div className={`text-center ${className}`}>
      <p className="text-sm text-gray-600 mb-1">{label}</p>
      <p className="text-2xl font-bold text-green-600">{formattedAmount}</p>
    </div>
  );
};

AmountDisplay.propTypes = {
  amount: PropTypes.number.isRequired,
  label: PropTypes.string,
  className: PropTypes.string,
};

export default AmountDisplay;
