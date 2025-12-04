import PropTypes from 'prop-types';

const ArticuloTypeIcon = ({ type }) => {
  const icons = {
    'oro': '🥇',
    'plata': '🥈',
    'electrónicos': '📱',
    'joyas': '💎',
    'vehículos': '🚗',
    'otros': '📦'
  };

  return (
    <span className="text-2xl" title={type}>
      {icons[type] || icons.otros}
    </span>
  );
};

ArticuloTypeIcon.propTypes = {
  type: PropTypes.string.isRequired,
};

export default ArticuloTypeIcon;
