import PropTypes from 'prop-types';
import Badge from '../../../../components/ui/Badge';

const InterestStatusBadge = ({ status }) => {
  const variants = {
    'generado': 'info',
    'pendiente': 'warning',
    'pagado': 'success',
    'cancelado': 'secondary'
  };

  return (
    <Badge variant={variants[status] || 'secondary'}>
      {status}
    </Badge>
  );
};

InterestStatusBadge.propTypes = {
  status: PropTypes.string.isRequired,
};

export default InterestStatusBadge;
