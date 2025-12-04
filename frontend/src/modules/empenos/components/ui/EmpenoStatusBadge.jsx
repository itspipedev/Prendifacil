import PropTypes from 'prop-types';
import Badge from '../../../../components/ui/Badge';

const EmpenoStatusBadge = ({ status }) => {
  const variants = {
    'activo': 'info',
    'completado': 'success',
    'vencido': 'danger',
    'cancelado': 'secondary'
  };

  return (
    <Badge variant={variants[status] || 'secondary'}>
      {status}
    </Badge>
  );
};

EmpenoStatusBadge.propTypes = {
  status: PropTypes.string.isRequired,
};

export default EmpenoStatusBadge;
