import PropTypes from 'prop-types';

const PaymentMethodIcon = ({ method }) => {
  const icons = {
    'efectivo': '💵',
    'transferencia': '🏦',
    'tarjeta': '💳',
    'cheque': '📝',
    'otro': '💰'
  };

  return (
    <span className="text-2xl" title={method}>
      {icons[method?.toLowerCase()] || icons.otro}
    </span>
  );
};

PaymentMethodIcon.propTypes = {
  method: PropTypes.string.isRequired,
};

export default PaymentMethodIcon;
