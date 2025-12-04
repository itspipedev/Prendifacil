import PropTypes from 'prop-types';
import Badge from '../../../../components/ui/Badge';

const PrestamoStatusBadge = ({ status }) => {
  const variants = {
    'pendiente': 'warning',
    'pagado': 'success',
    'vencido': 'danger',
    'cancelado': 'secondary'
  };

  return (
    <Badge variant={variants[status] || 'secondary'}>
      {status}
    </Badge>
  );
};

PrestamoStatusBadge.propTypes = {
  status: PropTypes.string.isRequired,
};

export default PrestamoStatusBadge;
