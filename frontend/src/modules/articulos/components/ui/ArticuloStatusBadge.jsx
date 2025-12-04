import PropTypes from 'prop-types';
import Badge from '../../../../components/ui/Badge';

const ArticuloStatusBadge = ({ status }) => {
  const variants = {
    'disponible': 'success',
    'empeñado': 'warning',
    'vendido': 'secondary',
    'retirado': 'info'
  };

  return (
    <Badge variant={variants[status] || 'secondary'}>
      {status}
    </Badge>
  );
};

ArticuloStatusBadge.propTypes = {
  status: PropTypes.string.isRequired,
};

export default ArticuloStatusBadge;
