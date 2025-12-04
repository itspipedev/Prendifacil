import PropTypes from 'prop-types';
import Badge from '../../../../components/ui/Badge';

const RoleBadge = ({ role }) => {
  const variants = {
    'admin': 'danger',
    'empleado': 'info',
    'gerente': 'warning',
    'usuario': 'secondary'
  };

  return (
    <Badge variant={variants[role?.nombre_rol?.toLowerCase()] || 'secondary'}>
      {role?.nombre_rol || 'Sin rol'}
    </Badge>
  );
};

RoleBadge.propTypes = {
  role: PropTypes.object.isRequired,
};

export default RoleBadge;
