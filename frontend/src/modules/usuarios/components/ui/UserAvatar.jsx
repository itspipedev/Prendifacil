import PropTypes from 'prop-types';

const UserAvatar = ({ user, size = 'md' }) => {
  const sizes = {
    sm: 'w-8 h-8 text-sm',
    md: 'w-12 h-12 text-base',
    lg: 'w-16 h-16 text-xl',
    xl: 'w-24 h-24 text-3xl'
  };

  const initial = user?.nombre_usuario?.charAt(0)?.toUpperCase() || 'U';

  return (
    <div className={`${sizes[size]} rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold shadow-md`}>
      {user?.avatar ? (
        <img src={user.avatar} alt={user.nombre_usuario} className="w-full h-full rounded-full object-cover" />
      ) : (
        <span>{initial}</span>
      )}
    </div>
  );
};

UserAvatar.propTypes = {
  user: PropTypes.object.isRequired,
  size: PropTypes.oneOf(['sm', 'md', 'lg', 'xl']),
};

export default UserAvatar;
